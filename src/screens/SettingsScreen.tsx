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
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { pluviometroAPI, Pluviometro } from '../services/api';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [pluviometros, setPluviometros] = useState<Pluviometro[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Pluviometro | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    latitude: '',
    longitude: '',
    descricao: '',
  });
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    carregarPluviometros();
  }, []);

  const carregarPluviometros = async () => {
    try {
      setLoading(true);
      const dados = await pluviometroAPI.listar();
      setPluviometros(dados);
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao carregar pluviômetros');
    } finally {
      setLoading(false);
    }
  };

  const obterLocalizacao = async () => {
    try {
      setGettingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'É necessário permitir o acesso à localização');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setFormData({
        ...formData,
        latitude: location.coords.latitude.toString(),
        longitude: location.coords.longitude.toString(),
      });
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao obter localização: ' + error.message);
    } finally {
      setGettingLocation(false);
    }
  };

  const abrirModal = (pluviometro?: Pluviometro) => {
    if (pluviometro) {
      setEditing(pluviometro);
      setFormData({
        nome: pluviometro.nome,
        latitude: pluviometro.latitude != null ? String(pluviometro.latitude) : '',
        longitude: pluviometro.longitude != null ? String(pluviometro.longitude) : '',
        descricao: pluviometro.descricao || '',
      });
    } else {
      setEditing(null);
      setFormData({
        nome: '',
        latitude: '',
        longitude: '',
        descricao: '',
      });
    }
    setModalVisible(true);
  };

  const fecharModal = () => {
    setModalVisible(false);
    setEditing(null);
    setFormData({
      nome: '',
      latitude: '',
      longitude: '',
      descricao: '',
    });
  };

  const salvar = async () => {
    console.log('📝 [SettingsScreen] Iniciando salvamento de pluviômetro');
    console.log('📦 [SettingsScreen] Dados do formulário:', formData);
    
    if (!formData.nome || !formData.latitude || !formData.longitude) {
      console.log('❌ [SettingsScreen] Validação falhou: campos obrigatórios vazios');
      Alert.alert('Atenção', 'Preencha nome, latitude e longitude');
      return;
    }

    try {
      const dados = {
        nome: formData.nome,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        descricao: formData.descricao || undefined,
      };

      console.log('📤 [SettingsScreen] Dados preparados para envio:', dados);
      console.log('✏️ [SettingsScreen] Modo:', editing ? 'Edição' : 'Criação');

      if (editing) {
        console.log('🔄 [SettingsScreen] Atualizando pluviômetro ID:', editing.id);
        await pluviometroAPI.atualizar(editing.id, dados);
        console.log('✅ [SettingsScreen] Pluviômetro atualizado com sucesso');
        Alert.alert('Sucesso', 'Pluviômetro atualizado com sucesso!');
      } else {
        console.log('➕ [SettingsScreen] Criando novo pluviômetro');
        const resultado = await pluviometroAPI.criar(dados);
        console.log('✅ [SettingsScreen] Pluviômetro criado com sucesso:', resultado);
        Alert.alert('Sucesso', 'Pluviômetro cadastrado com sucesso!');
      }

      fecharModal();
      carregarPluviometros();
    } catch (error: any) {
      console.error('❌ [SettingsScreen] Erro ao salvar pluviômetro:', error);
      console.error('❌ [SettingsScreen] Mensagem de erro:', error.message);
      console.error('❌ [SettingsScreen] Stack trace:', error.stack);
      Alert.alert('Erro', error.message || 'Erro ao salvar pluviômetro');
    }
  };

  const deletar = (id: number, nome: string) => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja realmente excluir o pluviômetro "${nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await pluviometroAPI.deletar(id);
              Alert.alert('Sucesso', 'Pluviômetro excluído com sucesso!');
              carregarPluviometros();
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Erro ao excluir pluviômetro');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text>Carregando pluviômetros...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Seção de Perfil */}
      <View style={styles.profileSection}>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => (navigation as any).navigate('Profile')}
        >
          <View style={styles.profileButtonContent}>
            <View style={styles.profileIconContainer}>
              <Ionicons name="person" size={24} color="#4CAF50" />
            </View>
            <View style={styles.profileTextContainer}>
              <Text style={styles.profileTitle}>Meu Perfil</Text>
              <Text style={styles.profileSubtitle}>Gerenciar informações da conta</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Pluviômetros</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => abrirModal()}>
          <Ionicons name="add" size={24} color="#FFF" />
          <Text style={styles.addButtonText}>Novo</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.list}>
        {pluviometros.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="rainy-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Nenhum pluviômetro cadastrado</Text>
            <Text style={styles.emptySubtext}>Toque em "Novo" para cadastrar</Text>
          </View>
        ) : (
          pluviometros.map((pluv) => (
            <View key={pluv.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="location" size={24} color="#4CAF50" />
                <Text style={styles.cardTitle}>{pluv.nome}</Text>
              </View>
              
              <View style={styles.cardInfo}>
                <Text style={styles.cardText}>
                  <Ionicons name="navigate" size={16} color="#666" />{' '}
                  {pluv.latitude != null ? Number(pluv.latitude).toFixed(6) : 'N/A'}, {pluv.longitude != null ? Number(pluv.longitude).toFixed(6) : 'N/A'}
                </Text>
                {pluv.descricao && (
                  <Text style={styles.cardText}>{pluv.descricao}</Text>
                )}
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => abrirModal(pluv)}
                >
                  <Ionicons name="pencil" size={18} color="#2196F3" />
                  <Text style={styles.actionButtonText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deletar(pluv.id, pluv.nome)}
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
                {editing ? 'Editar Pluviômetro' : 'Novo Pluviômetro'}
              </Text>
              <TouchableOpacity onPress={fecharModal}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>Nome *</Text>
              <TextInput
                style={styles.input}
                value={formData.nome}
                onChangeText={(text) => setFormData({ ...formData, nome: text })}
                placeholder="Ex: Pluviômetro 1"
              />

              <View style={styles.locationRow}>
                <View style={styles.locationInput}>
                  <Text style={styles.label}>Latitude *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.latitude}
                    onChangeText={(text) => setFormData({ ...formData, latitude: text })}
                    placeholder="Ex: -23.550520"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.locationInput}>
                  <Text style={styles.label}>Longitude *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.longitude}
                    onChangeText={(text) => setFormData({ ...formData, longitude: text })}
                    placeholder="Ex: -46.633308"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.gpsButton}
                onPress={obterLocalizacao}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="locate" size={20} color="#FFF" />
                    <Text style={styles.gpsButtonText}>Usar Localização Atual</Text>
                  </>
                )}
              </TouchableOpacity>

              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.descricao}
                onChangeText={(text) => setFormData({ ...formData, descricao: text })}
                placeholder="Observações sobre o pluviômetro"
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
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cardInfo: {
    marginBottom: 12,
  },
  cardText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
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
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  locationRow: {
    flexDirection: 'row',
    gap: 12,
  },
  locationInput: {
    flex: 1,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    padding: 14,
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  gpsButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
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
  profileSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  profileButton: {
    backgroundColor: '#FFF',
  },
  profileButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  profileIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileTextContainer: {
    flex: 1,
  },
  profileTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  profileSubtitle: {
    fontSize: 14,
    color: '#666',
  },
});
