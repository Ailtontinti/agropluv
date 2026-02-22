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
import { talhaoAPI, Talhao } from '../services/api';

export default function TalhaoScreen() {
  const [talhoes, setTalhoes] = useState<Talhao[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Talhao | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    area_hectares: '',
    latitude: '',
    longitude: '',
    descricao: '',
  });
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    carregarTalhoes();
  }, []);

  const carregarTalhoes = async () => {
    try {
      setLoading(true);
      const dados = await talhaoAPI.listar();
      setTalhoes(dados);
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao carregar talhões');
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

  const abrirModal = (talhao?: Talhao) => {
    if (talhao) {
      setEditing(talhao);
      setFormData({
        nome: talhao.nome,
        area_hectares: talhao.area_hectares != null ? String(talhao.area_hectares) : '',
        latitude: talhao.latitude != null ? String(talhao.latitude) : '',
        longitude: talhao.longitude != null ? String(talhao.longitude) : '',
        descricao: talhao.descricao || '',
      });
    } else {
      setEditing(null);
      setFormData({
        nome: '',
        area_hectares: '',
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
      area_hectares: '',
      latitude: '',
      longitude: '',
      descricao: '',
    });
  };

  const salvar = async () => {
    if (!formData.nome.trim()) {
      Alert.alert('Atenção', 'Preencha o nome do talhão');
      return;
    }

    try {
      const dados: any = {
        nome: formData.nome.trim(),
        descricao: formData.descricao || undefined,
      };

      // Adicionar área se fornecida
      if (formData.area_hectares.trim()) {
        const area = parseFloat(formData.area_hectares);
        if (isNaN(area) || area < 0) {
          Alert.alert('Erro', 'Área deve ser um número positivo');
          return;
        }
        dados.area_hectares = area;
      }

      // Adicionar coordenadas se fornecidas
      if (formData.latitude.trim() && formData.longitude.trim()) {
        const lat = parseFloat(formData.latitude);
        const lng = parseFloat(formData.longitude);
        
        if (isNaN(lat) || lat < -90 || lat > 90) {
          Alert.alert('Erro', 'Latitude deve estar entre -90 e 90');
          return;
        }
        
        if (isNaN(lng) || lng < -180 || lng > 180) {
          Alert.alert('Erro', 'Longitude deve estar entre -180 e 180');
          return;
        }
        
        dados.latitude = lat;
        dados.longitude = lng;
      }

      if (editing) {
        await talhaoAPI.atualizar(editing.id, dados);
        Alert.alert('Sucesso', 'Talhão atualizado com sucesso!');
      } else {
        await talhaoAPI.criar(dados);
        Alert.alert('Sucesso', 'Talhão cadastrado com sucesso!');
      }

      fecharModal();
      carregarTalhoes();
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao salvar talhão');
    }
  };

  const deletar = (id: number, nome: string) => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja realmente excluir o talhão "${nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await talhaoAPI.deletar(id);
              Alert.alert('Sucesso', 'Talhão excluído com sucesso!');
              carregarTalhoes();
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Erro ao excluir talhão');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Carregando talhões...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Talhões</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => abrirModal()}
        >
          <Ionicons name="add" size={24} color="#FFF" />
          <Text style={styles.addButtonText}>Novo</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {talhoes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="map-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>Nenhum talhão cadastrado</Text>
            <Text style={styles.emptySubtext}>
              Toque em "Novo" para cadastrar seu primeiro talhão
            </Text>
          </View>
        ) : (
          talhoes.map((talhao) => (
            <View key={talhao.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="map" size={24} color="#FFD54F" />
                <Text style={styles.cardTitle}>{talhao.nome}</Text>
              </View>
              
              <View style={styles.cardInfo}>
                {talhao.area_hectares != null && (
                  <Text style={styles.cardText}>
                    <Ionicons name="resize" size={16} color="#666" />{' '}
                    Área: {talhao.area_hectares.toFixed(2)} hectares
                  </Text>
                )}
                {talhao.latitude != null && talhao.longitude != null && (
                  <Text style={styles.cardText}>
                    <Ionicons name="navigate" size={16} color="#666" />{' '}
                    {talhao.latitude.toFixed(6)}, {talhao.longitude.toFixed(6)}
                  </Text>
                )}
                {talhao.descricao && (
                  <Text style={styles.cardText}>{talhao.descricao}</Text>
                )}
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => abrirModal(talhao)}
                >
                  <Ionicons name="pencil" size={18} color="#2196F3" />
                  <Text style={styles.actionButtonText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deletar(talhao.id, talhao.nome)}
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
                {editing ? 'Editar Talhão' : 'Novo Talhão'}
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
                placeholder="Nome do talhão"
              />

              <Text style={styles.label}>Área (hectares)</Text>
              <TextInput
                style={styles.input}
                value={formData.area_hectares}
                onChangeText={(text) => setFormData({ ...formData, area_hectares: text })}
                placeholder="Ex: 10.5"
                keyboardType="numeric"
              />

              <Text style={styles.label}>Localização (opcional)</Text>
              <View style={styles.locationRow}>
                <TextInput
                  style={[styles.input, styles.locationInput]}
                  value={formData.latitude}
                  onChangeText={(text) => setFormData({ ...formData, latitude: text })}
                  placeholder="Latitude"
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, styles.locationInput]}
                  value={formData.longitude}
                  onChangeText={(text) => setFormData({ ...formData, longitude: text })}
                  placeholder="Longitude"
                  keyboardType="numeric"
                />
              </View>
              <TouchableOpacity
                style={styles.locationButton}
                onPress={obterLocalizacao}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="locate" size={20} color="#FFF" />
                    <Text style={styles.locationButtonText}>Usar Localização Atual</Text>
                  </>
                )}
              </TouchableOpacity>

              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.descricao}
                onChangeText={(text) => setFormData({ ...formData, descricao: text })}
                placeholder="Descrição do talhão (opcional)"
                multiline
                numberOfLines={4}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFF',
    fontWeight: '600',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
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
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginLeft: 12,
  },
  cardInfo: {
    marginBottom: 12,
  },
  cardText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButton: {
    backgroundColor: '#E3F2FD',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  actionButtonText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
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
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  modalBody: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  locationRow: {
    flexDirection: 'row',
    gap: 12,
  },
  locationInput: {
    flex: 1,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  locationButtonText: {
    color: '#FFF',
    fontWeight: '600',
    marginLeft: 8,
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
    fontSize: 16,
    fontWeight: 'bold',
  },
});
