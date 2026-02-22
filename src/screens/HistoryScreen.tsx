import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { medicaoAPI, pluviometroAPI, Medicao, Pluviometro } from '../services/api';

export default function HistoryScreen() {
  const [medicoes, setMedicoes] = useState<Medicao[]>([]);
  const [pluviometros, setPluviometros] = useState<Pluviometro[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Medicao | null>(null);
  const [filtros, setFiltros] = useState({
    pluviometro_id: '',
    data_inicio: '',
    data_fim: '',
  });
  const [formData, setFormData] = useState({
    pluviometro_id: '',
    data: format(new Date(), 'yyyy-MM-dd'),
    chuva_mm: '',
    observacoes: '',
  });
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerType, setPickerType] = useState<'filter' | 'form'>('filter');
  const [pickerValue, setPickerValue] = useState('');
  const [showDatePickerInicio, setShowDatePickerInicio] = useState(false);
  const [showDatePickerFim, setShowDatePickerFim] = useState(false);
  const [dateInicio, setDateInicio] = useState<Date | null>(null);
  const [dateFim, setDateFim] = useState<Date | null>(null);

  useEffect(() => {
    carregarPluviometros();
    carregarMedicoes();
  }, []);

  const carregarPluviometros = async () => {
    try {
      const dados = await pluviometroAPI.listar();
      setPluviometros(dados);
    } catch (error: any) {
      console.error('Erro ao carregar pluviômetros:', error);
    }
  };

  const carregarMedicoes = async () => {
    try {
      setLoading(true);
      const filtrosAplicados: any = {};
      if (filtros.pluviometro_id) {
        filtrosAplicados.pluviometro_id = parseInt(filtros.pluviometro_id);
      }
      if (filtros.data_inicio) {
        filtrosAplicados.data_inicio = filtros.data_inicio;
      }
      if (filtros.data_fim) {
        filtrosAplicados.data_fim = filtros.data_fim;
      }

      const dados = await medicaoAPI.listar(Object.keys(filtrosAplicados).length > 0 ? filtrosAplicados : undefined);
      setMedicoes(dados);
    } catch (error: any) {
      const errorMessage = error?.message || 'Erro ao carregar medições';
      if (!errorMessage.includes('Sessão expirada')) {
        Alert.alert('Erro', errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarMedicoes();
  }, [filtros]);

  // Sincronizar estados de data com filtros
  useEffect(() => {
    if (filtros.data_inicio) {
      try {
        const parsedDate = parseISO(filtros.data_inicio);
        if (!isNaN(parsedDate.getTime())) {
          setDateInicio(parsedDate);
        }
      } catch (error) {
        // Ignora erros de parsing
      }
    } else {
      setDateInicio(null);
    }
  }, [filtros.data_inicio]);

  useEffect(() => {
    if (filtros.data_fim) {
      try {
        const parsedDate = parseISO(filtros.data_fim);
        if (!isNaN(parsedDate.getTime())) {
          setDateFim(parsedDate);
        }
      } catch (error) {
        // Ignora erros de parsing
      }
    } else {
      setDateFim(null);
    }
  }, [filtros.data_fim]);

  const aplicarFiltros = () => {
    carregarMedicoes();
  };

  const limparFiltros = () => {
    setFiltros({
      pluviometro_id: '',
      data_inicio: '',
      data_fim: '',
    });
    setDateInicio(null);
    setDateFim(null);
  };

  const abrirModal = (medicao?: Medicao) => {
    if (medicao) {
      setEditing(medicao);
      setFormData({
        pluviometro_id: medicao.pluviometro_id.toString(),
        data: medicao.data,
        chuva_mm: medicao.chuva_mm.toString(),
        observacoes: medicao.observacoes || '',
      });
    } else {
      setEditing(null);
      setFormData({
        pluviometro_id: '',
        data: format(new Date(), 'yyyy-MM-dd'),
        chuva_mm: '',
        observacoes: '',
      });
    }
    setModalVisible(true);
  };

  const fecharModal = () => {
    setModalVisible(false);
    setEditing(null);
    setFormData({
      pluviometro_id: '',
      data: format(new Date(), 'yyyy-MM-dd'),
      chuva_mm: '',
      observacoes: '',
    });
  };

  const salvar = async () => {
    if (!formData.pluviometro_id || !formData.data || !formData.chuva_mm) {
      Alert.alert('Atenção', 'Preencha pluviômetro, data e chuva (mm)');
      return;
    }

    try {
      const dados = {
        pluviometro_id: parseInt(formData.pluviometro_id),
        data: formData.data,
        chuva_mm: parseFloat(formData.chuva_mm),
        observacoes: formData.observacoes || undefined,
      };

      if (editing) {
        await medicaoAPI.atualizar(editing.id, {
          chuva_mm: dados.chuva_mm,
          observacoes: dados.observacoes,
        });
        Alert.alert('Sucesso', 'Medição atualizada com sucesso!');
      } else {
        await medicaoAPI.criar(dados);
        Alert.alert('Sucesso', 'Medição cadastrada com sucesso!');
      }

      fecharModal();
      carregarMedicoes();
    } catch (error: any) {
      const errorMessage = error?.message || 'Erro ao salvar medição';
      if (!errorMessage.includes('Sessão expirada')) {
        Alert.alert('Erro', errorMessage);
      }
    }
  };

  const deletar = (id: number, data: string) => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja realmente excluir a medição de ${format(parseISO(data), 'dd/MM/yyyy', { locale: ptBR })}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await medicaoAPI.deletar(id);
              Alert.alert('Sucesso', 'Medição excluída com sucesso!');
              carregarMedicoes();
            } catch (error: any) {
              const errorMessage = error?.message || 'Erro ao excluir medição';
              if (!errorMessage.includes('Sessão expirada')) {
                Alert.alert('Erro', errorMessage);
              }
            }
          },
        },
      ]
    );
  };

  if (loading && medicoes.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text>Carregando medições...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Histórico de Medições</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => abrirModal()}>
          <Ionicons name="add" size={24} color="#FFF" />
          <Text style={styles.addButtonText}>Nova</Text>
        </TouchableOpacity>
      </View>

      {/* Filtros */}
      <View style={styles.filtersContainer}>
        <Text style={styles.filtersTitle}>Filtros</Text>
        
        <View style={styles.filterRow}>
          <View style={styles.filterInput}>
            <Text style={styles.filterLabel}>Pluviômetro</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => {
                setPickerType('filter');
                setPickerValue(filtros.pluviometro_id);
                setPickerVisible(true);
              }}
            >
              <Text style={styles.pickerButtonText}>
                {filtros.pluviometro_id
                  ? pluviometros.find((p) => p.id.toString() === filtros.pluviometro_id)?.nome || 'Todos'
                  : 'Todos'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.filterInput}>
            <Text style={styles.filterLabel}>Data Início</Text>
            <TouchableOpacity
              style={[styles.input, styles.dateInputContainer]}
              onPress={() => setShowDatePickerInicio(true)}
            >
              <Text style={[styles.dateInputText, !filtros.data_inicio && styles.dateInputPlaceholder]}>
                {filtros.data_inicio || 'YYYY-MM-DD'}
              </Text>
              <Ionicons name="calendar-outline" size={20} color="#666" />
            </TouchableOpacity>
            {showDatePickerInicio && Platform.OS === 'ios' && (
              <Modal
                visible={showDatePickerInicio}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowDatePickerInicio(false)}
              >
                <View style={styles.datePickerModal}>
                  <View style={styles.datePickerContainer}>
                    <View style={styles.datePickerHeader}>
                      <TouchableOpacity onPress={() => setShowDatePickerInicio(false)}>
                        <Text style={styles.datePickerCancel}>Cancelar</Text>
                      </TouchableOpacity>
                      <Text style={styles.datePickerTitle}>Selecionar Data</Text>
                      <TouchableOpacity
                        onPress={() => {
                          if (dateInicio) {
                            setFiltros({ ...filtros, data_inicio: format(dateInicio, 'yyyy-MM-dd') });
                          }
                          setShowDatePickerInicio(false);
                        }}
                      >
                        <Text style={styles.datePickerConfirm}>Confirmar</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={dateInicio || new Date()}
                      mode="date"
                      display="spinner"
                      onChange={(event, selectedDate) => {
                        if (selectedDate) {
                          setDateInicio(selectedDate);
                        }
                      }}
                      locale="pt-BR"
                    />
                  </View>
                </View>
              </Modal>
            )}
          </View>
          <View style={styles.filterInput}>
            <Text style={styles.filterLabel}>Data Fim</Text>
            <TouchableOpacity
              style={[styles.input, styles.dateInputContainer]}
              onPress={() => setShowDatePickerFim(true)}
            >
              <Text style={[styles.dateInputText, !filtros.data_fim && styles.dateInputPlaceholder]}>
                {filtros.data_fim || 'YYYY-MM-DD'}
              </Text>
              <Ionicons name="calendar-outline" size={20} color="#666" />
            </TouchableOpacity>
            {showDatePickerFim && Platform.OS === 'ios' && (
              <Modal
                visible={showDatePickerFim}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowDatePickerFim(false)}
              >
                <View style={styles.datePickerModal}>
                  <View style={styles.datePickerContainer}>
                    <View style={styles.datePickerHeader}>
                      <TouchableOpacity onPress={() => setShowDatePickerFim(false)}>
                        <Text style={styles.datePickerCancel}>Cancelar</Text>
                      </TouchableOpacity>
                      <Text style={styles.datePickerTitle}>Selecionar Data</Text>
                      <TouchableOpacity
                        onPress={() => {
                          if (dateFim) {
                            setFiltros({ ...filtros, data_fim: format(dateFim, 'yyyy-MM-dd') });
                          }
                          setShowDatePickerFim(false);
                        }}
                      >
                        <Text style={styles.datePickerConfirm}>Confirmar</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={dateFim || new Date()}
                      mode="date"
                      display="spinner"
                      onChange={(event, selectedDate) => {
                        if (selectedDate) {
                          setDateFim(selectedDate);
                        }
                      }}
                      locale="pt-BR"
                    />
                  </View>
                </View>
              </Modal>
            )}
          </View>
        </View>

        <View style={styles.filterActions}>
          <TouchableOpacity style={styles.filterButton} onPress={aplicarFiltros}>
            <Ionicons name="search" size={18} color="#FFF" />
            <Text style={styles.filterButtonText}>Aplicar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.filterButton, styles.clearButton]} onPress={limparFiltros}>
            <Ionicons name="close-circle" size={18} color="#FFF" />
            <Text style={styles.filterButtonText}>Limpar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.list}>
        {medicoes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="water-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Nenhuma medição encontrada</Text>
            <Text style={styles.emptySubtext}>Toque em "Nova" para cadastrar</Text>
          </View>
        ) : (
          medicoes.map((med) => (
            <View key={med.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="rainy" size={24} color="#2196F3" />
                <View style={styles.cardHeaderText}>
                  <Text style={styles.cardTitle}>{med.pluviometro_nome || 'Pluviômetro'}</Text>
                  <Text style={styles.cardDate}>
                    {format(parseISO(med.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </Text>
                </View>
              </View>
              
              <View style={styles.cardInfo}>
                <Text style={styles.cardValue}>
                  {med.chuva_mm != null ? Number(med.chuva_mm).toFixed(1) : '0.0'} mm
                </Text>
                {med.observacoes && (
                  <Text style={styles.cardText}>{med.observacoes}</Text>
                )}
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => abrirModal(med)}
                >
                  <Ionicons name="pencil" size={18} color="#2196F3" />
                  <Text style={styles.actionButtonText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deletar(med.id, med.data)}
                >
                  <Ionicons name="trash" size={18} color="#F44336" />
                  <Text style={styles.actionButtonText}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={fecharModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editing ? 'Editar Medição' : 'Nova Medição'}
              </Text>
              <TouchableOpacity onPress={fecharModal}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>Pluviômetro *</Text>
              <TouchableOpacity
                style={[styles.pickerButton, !!editing && styles.pickerButtonDisabled]}
                onPress={() => {
                  if (!editing) {
                    setPickerType('form');
                    setPickerValue(formData.pluviometro_id);
                    setPickerVisible(true);
                  }
                }}
                disabled={!!editing}
              >
                <Text style={[styles.pickerButtonText, !formData.pluviometro_id && styles.pickerButtonPlaceholder]}>
                  {formData.pluviometro_id
                    ? pluviometros.find((p) => p.id.toString() === formData.pluviometro_id)?.nome
                    : 'Selecione um pluviômetro'}
                </Text>
                {!editing && <Ionicons name="chevron-down" size={20} color="#666" />}
              </TouchableOpacity>

              <Text style={styles.label}>Data *</Text>
              <TextInput
                style={styles.input}
                value={formData.data}
                onChangeText={(text) => setFormData({ ...formData, data: text })}
                placeholder="YYYY-MM-DD"
                editable={!editing}
              />

              <Text style={styles.label}>Chuva (mm) *</Text>
              <TextInput
                style={styles.input}
                value={formData.chuva_mm}
                onChangeText={(text) => setFormData({ ...formData, chuva_mm: text })}
                placeholder="Ex: 25.5"
                keyboardType="numeric"
              />

              <Text style={styles.label}>Observações</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.observacoes}
                onChangeText={(text) => setFormData({ ...formData, observacoes: text })}
                placeholder="Observações sobre a medição"
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity style={styles.saveButton} onPress={salvar}>
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de Picker */}
      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.pickerModalOverlay}>
          <View style={styles.pickerModalContent}>
            <View style={styles.pickerModalHeader}>
              <Text style={styles.pickerModalTitle}>Selecione um pluviômetro</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <TouchableOpacity
                style={styles.pickerOption}
                onPress={() => {
                  if (pickerType === 'filter') {
                    setFiltros({ ...filtros, pluviometro_id: '' });
                  } else {
                    setFormData({ ...formData, pluviometro_id: '' });
                  }
                  setPickerVisible(false);
                }}
              >
                <Text style={styles.pickerOptionText}>Todos</Text>
                {((pickerType === 'filter' && filtros.pluviometro_id === '') ||
                  (pickerType === 'form' && formData.pluviometro_id === '')) && (
                  <Ionicons name="checkmark" size={20} color="#4CAF50" />
                )}
              </TouchableOpacity>
              {pluviometros.map((pluv) => (
                <TouchableOpacity
                  key={pluv.id}
                  style={styles.pickerOption}
                  onPress={() => {
                    if (pickerType === 'filter') {
                      setFiltros({ ...filtros, pluviometro_id: pluv.id.toString() });
                    } else {
                      setFormData({ ...formData, pluviometro_id: pluv.id.toString() });
                    }
                    setPickerVisible(false);
                  }}
                >
                  <Text style={styles.pickerOptionText}>{pluv.nome}</Text>
                  {((pickerType === 'filter' && filtros.pluviometro_id === pluv.id.toString()) ||
                    (pickerType === 'form' && formData.pluviometro_id === pluv.id.toString())) && (
                    <Ionicons name="checkmark" size={20} color="#4CAF50" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* DatePickers para Android */}
      {showDatePickerInicio && Platform.OS === 'android' && (
        <DateTimePicker
          value={dateInicio || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePickerInicio(false);
            if (event.type === 'set' && selectedDate) {
              setDateInicio(selectedDate);
              setFiltros({ ...filtros, data_inicio: format(selectedDate, 'yyyy-MM-dd') });
            }
          }}
        />
      )}
      {showDatePickerFim && Platform.OS === 'android' && (
        <DateTimePicker
          value={dateFim || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePickerFim(false);
            if (event.type === 'set' && selectedDate) {
              setDateFim(selectedDate);
              setFiltros({ ...filtros, data_fim: format(selectedDate, 'yyyy-MM-dd') });
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  filtersContainer: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  filtersTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  filterInput: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  dateInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateInputText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  dateInputPlaceholder: {
    color: '#999',
  },
  pickerButton: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  pickerButtonPlaceholder: {
    color: '#999',
  },
  pickerButtonDisabled: {
    backgroundColor: '#EEE',
    opacity: 0.6,
  },
  pickerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  pickerModalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  pickerModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  pickerModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#333',
  },
  filterActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  clearButton: {
    backgroundColor: '#F44336',
  },
  filterButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  list: {
    flex: 1,
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cardDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  cardInfo: {
    marginBottom: 12,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  cardText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 6,
  },
  editButton: {
    backgroundColor: '#E3F2FD',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  datePickerModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  datePickerContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  datePickerCancel: {
    fontSize: 16,
    color: '#F44336',
    fontWeight: '600',
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  datePickerConfirm: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
});
