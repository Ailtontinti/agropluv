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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { medicaoAPI, pluviometroAPI, talhaoAPI, Medicao, Pluviometro, Talhao } from '../services/api';
import { useNavigation } from '@react-navigation/native';

export default function ViewDataScreen() {
  const navigation = useNavigation();
  const [medicoes, setMedicoes] = useState<Medicao[]>([]);
  const [pluviometros, setPluviometros] = useState<Pluviometro[]>([]);
  const [talhoes, setTalhoes] = useState<Talhao[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    pluviometro_id: '',
    talhao_id: '',
    data_inicio: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    data_fim: format(new Date(), 'yyyy-MM-dd'),
  });
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerType, setPickerType] = useState<'pluviometro' | 'talhao'>('pluviometro');
  const [pickerValue, setPickerValue] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    // Aplicar filtros quando mudarem (após carregamento inicial)
    if (pluviometros.length > 0 || talhoes.length > 0) {
      aplicarFiltros();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros.pluviometro_id, filtros.talhao_id, filtros.data_inicio, filtros.data_fim]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [pluvs, talhs] = await Promise.all([
        pluviometroAPI.listar(),
        talhaoAPI.listar(),
      ]);
      setPluviometros(pluvs);
      setTalhoes(talhs);
      await aplicarFiltros();
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const aplicarFiltros = async () => {
    try {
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

      const dados = await medicaoAPI.listar(
        Object.keys(filtrosAplicados).length > 0 ? filtrosAplicados : undefined
      );
      
      // Filtrar por talhão se selecionado (filtrar por pluviômetros do talhão)
      let medicoesFiltradas = dados;
      if (filtros.talhao_id) {
        // TODO: Implementar relação entre talhão e pluviômetros
        // Por enquanto, apenas filtra as medições
        medicoesFiltradas = dados;
      }
      
      setMedicoes(medicoesFiltradas);
    } catch (error: any) {
      console.error('Erro ao aplicar filtros:', error);
    }
  };

  const limparFiltros = () => {
    setFiltros({
      pluviometro_id: '',
      talhao_id: '',
      data_inicio: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
      data_fim: format(new Date(), 'yyyy-MM-dd'),
    });
  };

  const exportarDados = async () => {
    try {
      // Criar CSV com os dados filtrados
      let csv = 'Data,Pluviômetro,Chuva (mm),Observações\n';
      
      medicoes.forEach((med) => {
        const dataFormatada = format(parseISO(med.data), 'dd/MM/yyyy');
        const nomePluv = med.pluviometro_nome || `Pluviômetro ${med.pluviometro_id}`;
        const chuva = med.chuva_mm != null ? Number(med.chuva_mm).toFixed(2) : '0.00';
        const obs = med.observacoes || '';
        csv += `${dataFormatada},${nomePluv},${chuva},"${obs}"\n`;
      });

      Alert.alert(
        'Exportar Dados',
        `Total de ${medicoes.length} registro(s) para exportar.\n\nFuncionalidade de exportação será implementada em breve.`,
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao exportar dados');
    }
  };

  const compararPropriedades = () => {
    if (talhoes.length < 2) {
      Alert.alert(
        'Atenção',
        'É necessário ter pelo menos 2 talhões cadastrados para comparar propriedades.'
      );
      return;
    }
    Alert.alert(
      'Comparar Propriedades',
      'Funcionalidade de comparação entre propriedades será implementada em breve.'
    );
  };

  const analiseDetalhada = () => {
    if (medicoes.length === 0) {
      Alert.alert('Atenção', 'Não há dados para análise no período selecionado.');
      return;
    }

    // Calcular estatísticas
    const totalChuva = medicoes.reduce((sum, m) => sum + m.chuva_mm, 0);
    const mediaChuva = totalChuva / medicoes.length;
    const maxChuva = Math.max(...medicoes.map(m => m.chuva_mm));
    const minChuva = Math.min(...medicoes.map(m => m.chuva_mm));
    const diasComChuva = medicoes.filter(m => m.chuva_mm > 0).length;

    Alert.alert(
      'Análise Detalhada',
      `Período: ${format(parseISO(filtros.data_inicio), 'dd/MM/yyyy')} a ${format(parseISO(filtros.data_fim), 'dd/MM/yyyy')}\n\n` +
      `Total de registros: ${medicoes.length}\n` +
      `Total de chuva: ${totalChuva.toFixed(2)} mm\n` +
      `Média diária: ${mediaChuva.toFixed(2)} mm\n` +
      `Máxima: ${maxChuva.toFixed(2)} mm\n` +
      `Mínima: ${minChuva.toFixed(2)} mm\n` +
      `Dias com chuva: ${diasComChuva}`,
      [{ text: 'OK' }]
    );
  };

  const calcularEstatisticas = () => {
    if (medicoes.length === 0) return null;

    const medicoesComChuva = medicoes.map(m => ({
      ...m,
      chuva_mm: m.chuva_mm != null ? Number(m.chuva_mm) : 0,
    }));

    const totalChuva = medicoesComChuva.reduce((sum, m) => sum + m.chuva_mm, 0);
    const mediaChuva = totalChuva / medicoesComChuva.length;
    const maxChuva = Math.max(...medicoesComChuva.map(m => m.chuva_mm));
    const minChuva = Math.min(...medicoesComChuva.map(m => m.chuva_mm));
    const diasComChuva = medicoesComChuva.filter(m => m.chuva_mm > 0).length;

    return {
      total: totalChuva,
      media: mediaChuva,
      max: maxChuva,
      min: minChuva,
      diasComChuva,
    };
  };

  const stats = calcularEstatisticas();

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Carregando dados...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#2c3e50" />
        </TouchableOpacity>
        <Text style={styles.title}>Visualizar Dados</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Filtros */}
        <View style={styles.filtersCard}>
          <Text style={styles.sectionTitle}>Filtros</Text>

          <Text style={styles.label}>Período</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateInputContainer}>
              <Text style={styles.dateLabel}>De:</Text>
              <TextInput
                style={styles.dateInput}
                value={filtros.data_inicio}
                onChangeText={(text) => setFiltros({ ...filtros, data_inicio: text })}
                placeholder="YYYY-MM-DD"
              />
            </View>
            <View style={styles.dateInputContainer}>
              <Text style={styles.dateLabel}>Até:</Text>
              <TextInput
                style={styles.dateInput}
                value={filtros.data_fim}
                onChangeText={(text) => setFiltros({ ...filtros, data_fim: text })}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>

          <Text style={styles.label}>Pluviômetro</Text>
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => {
              setPickerType('pluviometro');
              setPickerValue(filtros.pluviometro_id);
              setPickerVisible(true);
            }}
          >
            <Text style={[styles.pickerButtonText, !filtros.pluviometro_id && styles.pickerButtonPlaceholder]}>
              {filtros.pluviometro_id
                ? pluviometros.find((p) => p.id.toString() === filtros.pluviometro_id)?.nome
                : 'Todos os pluviômetros'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#666" />
          </TouchableOpacity>

          <Text style={styles.label}>Talhão (Propriedade)</Text>
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => {
              setPickerType('talhao');
              setPickerValue(filtros.talhao_id);
              setPickerVisible(true);
            }}
          >
            <Text style={[styles.pickerButtonText, !filtros.talhao_id && styles.pickerButtonPlaceholder]}>
              {filtros.talhao_id
                ? talhoes.find((t) => t.id.toString() === filtros.talhao_id)?.nome
                : 'Todas as propriedades'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#666" />
          </TouchableOpacity>

          <View style={styles.filterActions}>
            <TouchableOpacity style={styles.clearButton} onPress={limparFiltros}>
              <Text style={styles.clearButtonText}>Limpar Filtros</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Estatísticas */}
        {stats && (
          <View style={styles.statsCard}>
            <Text style={styles.sectionTitle}>Estatísticas do Período</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.total.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Total (mm)</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.media.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Média (mm)</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.max.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Máxima (mm)</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.min.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Mínima (mm)</Text>
              </View>
            </View>
            <Text style={styles.diasChuva}>
              Dias com chuva: {stats.diasComChuva} de {medicoes.length}
            </Text>
          </View>
        )}

        {/* Ações */}
        <View style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Ações</Text>

          <TouchableOpacity style={styles.actionButton} onPress={exportarDados}>
            <Ionicons name="download" size={24} color="#2196F3" />
            <Text style={styles.actionButtonText}>Exportar Dados</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={compararPropriedades}>
            <Ionicons name="git-compare" size={24} color="#FF9800" />
            <Text style={styles.actionButtonText}>Comparar Propriedades</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={analiseDetalhada}>
            <Ionicons name="analytics" size={24} color="#4CAF50" />
            <Text style={styles.actionButtonText}>Análise Detalhada</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de Medições */}
        <View style={styles.listCard}>
          <Text style={styles.sectionTitle}>
            Medições ({medicoes.length})
          </Text>
          {medicoes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="rainy-outline" size={48} color="#CCC" />
              <Text style={styles.emptyText}>Nenhuma medição encontrada</Text>
              <Text style={styles.emptySubtext}>
                Ajuste os filtros ou registre novas medições
              </Text>
            </View>
          ) : (
            medicoes.map((med) => {
              const dataFormatada = format(parseISO(med.data), 'dd/MM/yyyy', { locale: ptBR });
              return (
                <View key={med.id} style={styles.medicaoItem}>
                  <View style={styles.medicaoHeader}>
                    <Text style={styles.medicaoData}>{dataFormatada}</Text>
                    <Text style={styles.medicaoChuva}>
                      {med.chuva_mm != null ? Number(med.chuva_mm).toFixed(1) : '0.0'} mm
                    </Text>
                  </View>
                  <Text style={styles.medicaoPluviometro}>
                    {med.pluviometro_nome || `Pluviômetro ${med.pluviometro_id}`}
                  </Text>
                  {med.observacoes && (
                    <Text style={styles.medicaoObs}>{med.observacoes}</Text>
                  )}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Modal de Seleção */}
      <Modal
        visible={pickerVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Selecionar {pickerType === 'pluviometro' ? 'Pluviômetro' : 'Talhão'}
              </Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <TouchableOpacity
                style={styles.pickerOption}
                onPress={() => {
                  if (pickerType === 'pluviometro') {
                    setFiltros({ ...filtros, pluviometro_id: '' });
                  } else {
                    setFiltros({ ...filtros, talhao_id: '' });
                  }
                  setPickerVisible(false);
                }}
              >
                <Text style={styles.pickerOptionText}>
                  Todos {pickerType === 'pluviometro' ? 'os pluviômetros' : 'as propriedades'}
                </Text>
              </TouchableOpacity>
              {(pickerType === 'pluviometro' ? pluviometros : talhoes).map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.pickerOption}
                  onPress={() => {
                    if (pickerType === 'pluviometro') {
                      setFiltros({ ...filtros, pluviometro_id: item.id.toString() });
                    } else {
                      setFiltros({ ...filtros, talhao_id: item.id.toString() });
                    }
                    setPickerVisible(false);
                  }}
                >
                  <Text style={styles.pickerOptionText}>{item.nome}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  filtersCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionsCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginTop: 12,
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateInputContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateInput: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  pickerButtonPlaceholder: {
    color: '#999',
  },
  filterActions: {
    marginTop: 16,
  },
  clearButton: {
    padding: 12,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#F44336',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  diasChuva: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#BBB',
    marginTop: 8,
    textAlign: 'center',
  },
  medicaoItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  medicaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  medicaoData: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  medicaoChuva: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  medicaoPluviometro: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  medicaoObs: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic',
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
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  pickerOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#2c3e50',
  },
});
