import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { perfilAPI, UsuarioPerfil } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const [perfil, setPerfil] = useState<UsuarioPerfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
  });

  const [passwordData, setPasswordData] = useState({
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: '',
  });

  useEffect(() => {
    carregarPerfil();
  }, []);

  const carregarPerfil = async () => {
    try {
      setLoading(true);
      const dados = await perfilAPI.obter();
      setPerfil(dados);
      setFormData({
        nome: dados.nome,
        email: dados.email,
      });
    } catch (error: any) {
      const errorMessage = error?.message || 'Erro ao carregar perfil';
      
      if (errorMessage.includes('Sessão expirada')) {
        signOut();
        return;
      }
      
      Alert.alert('Erro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const salvarPerfil = async () => {
    if (!formData.nome.trim() || !formData.email.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos');
      return;
    }

    if (!formData.email.includes('@')) {
      Alert.alert('Atenção', 'Email inválido');
      return;
    }

    try {
      setSaving(true);
      const dadosAtualizados = await perfilAPI.atualizar({
        nome: formData.nome.trim(),
        email: formData.email.trim(),
      });
      
      setPerfil(dadosAtualizados);
      setEditing(false);
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
    } catch (error: any) {
      const errorMessage = error?.message || 'Erro ao atualizar perfil';
      
      if (errorMessage.includes('Sessão expirada')) {
        signOut();
        return;
      }
      
      Alert.alert('Erro', errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const alterarSenha = async () => {
    if (!passwordData.senhaAtual || !passwordData.novaSenha || !passwordData.confirmarSenha) {
      Alert.alert('Atenção', 'Preencha todos os campos');
      return;
    }

    if (passwordData.novaSenha.length < 6) {
      Alert.alert('Atenção', 'A nova senha deve ter no mínimo 6 caracteres');
      return;
    }

    if (passwordData.novaSenha !== passwordData.confirmarSenha) {
      Alert.alert('Atenção', 'As senhas não coincidem');
      return;
    }

    try {
      setSaving(true);
      await perfilAPI.alterarSenha({
        senhaAtual: passwordData.senhaAtual,
        novaSenha: passwordData.novaSenha,
      });
      
      setShowPasswordModal(false);
      setPasswordData({
        senhaAtual: '',
        novaSenha: '',
        confirmarSenha: '',
      });
      Alert.alert('Sucesso', 'Senha alterada com sucesso!');
    } catch (error: any) {
      const errorMessage = error?.message || 'Erro ao alterar senha';
      
      if (errorMessage.includes('Sessão expirada')) {
        signOut();
        return;
      }
      
      Alert.alert('Erro', errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const cancelarEdicao = () => {
    if (perfil) {
      setFormData({
        nome: perfil.nome,
        email: perfil.email,
      });
    }
    setEditing(false);
  };

  const confirmarLogout = () => {
    Alert.alert(
      'Confirmar saída',
      'Deseja realmente sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: signOut,
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
      </View>
    );
  }

  if (!perfil) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={50} color="#ccc" />
        <Text style={styles.errorText}>Erro ao carregar perfil</Text>
        <TouchableOpacity style={styles.retryButton} onPress={carregarPerfil}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header com Avatar */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={60} color="#4CAF50" />
        </View>
        <Text style={styles.headerName}>{perfil.nome}</Text>
        <Text style={styles.headerEmail}>{perfil.email}</Text>
        <Text style={styles.headerDate}>
          Membro desde {format(new Date(perfil.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </Text>
      </View>

      {/* Informações do Perfil */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="information-circle" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Informações Pessoais</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Nome</Text>
          {editing ? (
            <TextInput
              style={styles.input}
              value={formData.nome}
              onChangeText={(text) => setFormData({ ...formData, nome: text })}
              placeholder="Seu nome"
              editable={!saving}
            />
          ) : (
            <Text style={styles.value}>{perfil.nome}</Text>
          )}

          <Text style={[styles.label, { marginTop: 16 }]}>Email</Text>
          {editing ? (
            <TextInput
              style={styles.input}
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              placeholder="seu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!saving}
            />
          ) : (
            <Text style={styles.value}>{perfil.email}</Text>
          )}

          {editing ? (
            <View style={styles.editActions}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={cancelarEdicao}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={salvarPerfil}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Salvar</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              onPress={() => setEditing(true)}
            >
              <Ionicons name="pencil" size={18} color="#FFF" />
              <Text style={styles.editButtonText}>Editar Perfil</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Segurança */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="lock-closed" size={24} color="#FF9800" />
          <Text style={styles.sectionTitle}>Segurança</Text>
        </View>

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.securityButton}
            onPress={() => setShowPasswordModal(true)}
          >
            <Ionicons name="key" size={20} color="#FF9800" />
            <Text style={styles.securityButtonText}>Alterar Senha</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Logout */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={confirmarLogout}
        >
          <Ionicons name="log-out" size={20} color="#FFF" />
          <Text style={styles.logoutButtonText}>Sair da Conta</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de Alterar Senha */}
      <Modal
        visible={showPasswordModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Alterar Senha</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowPasswordModal(false);
                  setPasswordData({
                    senhaAtual: '',
                    novaSenha: '',
                    confirmarSenha: '',
                  });
                }}
              >
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>Senha Atual</Text>
              <TextInput
                style={styles.input}
                value={passwordData.senhaAtual}
                onChangeText={(text) => setPasswordData({ ...passwordData, senhaAtual: text })}
                placeholder="Digite sua senha atual"
                secureTextEntry
                editable={!saving}
              />

              <Text style={[styles.label, { marginTop: 16 }]}>Nova Senha</Text>
              <TextInput
                style={styles.input}
                value={passwordData.novaSenha}
                onChangeText={(text) => setPasswordData({ ...passwordData, novaSenha: text })}
                placeholder="Mínimo 6 caracteres"
                secureTextEntry
                editable={!saving}
              />

              <Text style={[styles.label, { marginTop: 16 }]}>Confirmar Nova Senha</Text>
              <TextInput
                style={styles.input}
                value={passwordData.confirmarSenha}
                onChangeText={(text) => setPasswordData({ ...passwordData, confirmarSenha: text })}
                placeholder="Digite a nova senha novamente"
                secureTextEntry
                editable={!saving}
              />

              <TouchableOpacity
                style={[styles.button, styles.saveButton, { marginTop: 24 }]}
                onPress={alterarSenha}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Alterar Senha</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
  },
  content: {
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  header: {
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headerEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  headerDate: {
    fontSize: 14,
    color: '#999',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  value: {
    fontSize: 16,
    color: '#333',
    paddingVertical: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 8,
    gap: 8,
  },
  editButton: {
    backgroundColor: '#4CAF50',
    marginTop: 16,
  },
  editButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
    fontSize: 16,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  securityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  securityButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F44336',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  logoutButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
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
});
