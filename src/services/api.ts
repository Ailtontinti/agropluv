import AsyncStorage from '@react-native-async-storage/async-storage';
import { refreshAuthToken } from '../context/AuthContext';
import { API_BASE_URL } from '../config/api';

// Tipos
export interface Pluviometro {
  id: number;
  nome: string;
  latitude: number;
  longitude: number;
  descricao?: string;
  created_at: string;
  updated_at: string;
}

export interface Medicao {
  id: number;
  pluviometro_id: number;
  data: string;
  chuva_mm: number;
  observacoes?: string;
  created_at: string;
  updated_at: string;
  pluviometro_nome?: string;
  latitude?: number;
  longitude?: number;
}

export interface Talhao {
  id: number;
  nome: string;
  area_hectares?: number;
  descricao?: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardData {
  chuvaMediaPorDia: Array<{
    data: string;
    media: number;
    qtdPluviometros: number;
  }>;
  maximaHoje: {
    valor: number;
    pluviometro: string | null;
  };
  chuvaDiaria: number;
  totalSemanal: number;
  totalMensal: number;
  totalSafra: number;
  chuva7dias: number[];
  chuva7diasAnterior: number[];
  qtdPluviometros: number;
}

export interface UsuarioPerfil {
  id: number;
  nome: string;
  email: string;
  created_at: string;
}

// Função auxiliar para obter token
async function getAuthToken(): Promise<string | null> {
  return await AsyncStorage.getItem('token');
}

// Função auxiliar para fazer requisições autenticadas
async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await getAuthToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      // Se for erro 401 (não autorizado), limpa o token
      if (response.status === 401) {
        await AsyncStorage.removeItem('token');
        // Atualiza o AuthContext imediatamente
        await refreshAuthToken();
        throw new Error('Sessão expirada. Por favor, faça login novamente.');
      }

      let errorMessage = `Erro ${response.status}: ${response.statusText}`;
      
      // Tenta obter mensagem de erro do JSON
      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const error = await response.json();
          errorMessage = error.erro || error.message || errorMessage;
        } else {
          // Se não for JSON, tenta ler como texto
          const text = await response.text();
          if (text) {
            errorMessage = text;
          }
        }
      } catch (parseError) {
        // Se falhar ao parsear, usa a mensagem padrão
        console.warn('Erro ao parsear resposta de erro:', parseError);
      }
      
      throw new Error(errorMessage);
    }

    return response;
  } catch (error: any) {
    // Captura erros de rede (fetch falhou completamente)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Erro de conexão: Verifique se o servidor está acessível e sua conexão com a internet');
    }
    
    // Se já é um Error com mensagem, re-lança
    if (error instanceof Error) {
      throw error;
    }
    
    // Caso contrário, cria um novo erro
    throw new Error(error?.message || 'Erro desconhecido ao fazer requisição');
  }
}

// API de Pluviômetros
export const pluviometroAPI = {
  listar: async (): Promise<Pluviometro[]> => {
    const response = await fetchWithAuth('/pluviometros');
    return response.json();
  },

  obter: async (id: number): Promise<Pluviometro> => {
    const response = await fetchWithAuth(`/pluviometros/${id}`);
    return response.json();
  },

  criar: async (dados: Omit<Pluviometro, 'id' | 'created_at' | 'updated_at'>): Promise<Pluviometro> => {
    console.log('📤 [API] Criando pluviômetro...');
    console.log('📦 [API] Dados enviados:', dados);
    try {
      const response = await fetchWithAuth('/pluviometros', {
        method: 'POST',
        body: JSON.stringify(dados),
      });
      console.log('✅ [API] Resposta recebida:', response.status, response.statusText);
      const resultado = await response.json();
      console.log('✅ [API] Dados retornados:', resultado);
      return resultado;
    } catch (error) {
      console.error('❌ [API] Erro ao criar pluviômetro:', error);
      throw error;
    }
  },

  atualizar: async (id: number, dados: Partial<Pluviometro>): Promise<Pluviometro> => {
    const response = await fetchWithAuth(`/pluviometros/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  deletar: async (id: number): Promise<void> => {
    await fetchWithAuth(`/pluviometros/${id}`, {
      method: 'DELETE',
    });
  },
};

// API de Medições
export const medicaoAPI = {
  listar: async (filtros?: {
    pluviometro_id?: number;
    data_inicio?: string;
    data_fim?: string;
  }): Promise<Medicao[]> => {
    const params = new URLSearchParams();
    if (filtros?.pluviometro_id) params.append('pluviometro_id', filtros.pluviometro_id.toString());
    if (filtros?.data_inicio) params.append('data_inicio', filtros.data_inicio);
    if (filtros?.data_fim) params.append('data_fim', filtros.data_fim);

    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await fetchWithAuth(`/medicoes${query}`);
    return response.json();
  },

  obter: async (id: number): Promise<Medicao> => {
    const response = await fetchWithAuth(`/medicoes/${id}`);
    return response.json();
  },

  criar: async (dados: {
    pluviometro_id: number;
    data: string;
    chuva_mm: number;
    observacoes?: string;
  }): Promise<Medicao> => {
    const response = await fetchWithAuth('/medicoes', {
      method: 'POST',
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  atualizar: async (id: number, dados: {
    chuva_mm: number;
    observacoes?: string;
  }): Promise<Medicao> => {
    const response = await fetchWithAuth(`/medicoes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  deletar: async (id: number): Promise<void> => {
    await fetchWithAuth(`/medicoes/${id}`, {
      method: 'DELETE',
    });
  },
};

// API de Dashboard
export const dashboardAPI = {
  obter: async (): Promise<DashboardData> => {
    const response = await fetchWithAuth('/dashboard');
    return response.json();
  },
};

// API de Perfil
export const perfilAPI = {
  obter: async (): Promise<UsuarioPerfil> => {
    const response = await fetchWithAuth('/auth/perfil');
    return response.json();
  },

  atualizar: async (dados: {
    nome: string;
    email: string;
  }): Promise<UsuarioPerfil> => {
    const response = await fetchWithAuth('/auth/perfil', {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  alterarSenha: async (dados: {
    senhaAtual: string;
    novaSenha: string;
  }): Promise<{ mensagem: string }> => {
    const response = await fetchWithAuth('/auth/perfil/senha', {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
    return response.json();
  },
};

// API de Talhões
export const talhaoAPI = {
  listar: async (): Promise<Talhao[]> => {
    const response = await fetchWithAuth('/talhoes');
    return response.json();
  },

  obter: async (id: number): Promise<Talhao> => {
    const response = await fetchWithAuth(`/talhoes/${id}`);
    return response.json();
  },

  criar: async (dados: Omit<Talhao, 'id' | 'created_at' | 'updated_at'>): Promise<Talhao> => {
    const response = await fetchWithAuth('/talhoes', {
      method: 'POST',
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  atualizar: async (id: number, dados: Partial<Talhao>): Promise<Talhao> => {
    const response = await fetchWithAuth(`/talhoes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  deletar: async (id: number): Promise<void> => {
    await fetchWithAuth(`/talhoes/${id}`, {
      method: 'DELETE',
    });
  },
};

// Interface para dados do mapa
export interface DadosMapa {
  pluviometro_id: number;
  pluviometro_nome: string;
  latitude: number;
  longitude: number;
  medicao_id?: number;
  data?: string;
  chuva_mm: number;
  observacoes?: string;
}

// API de Mapa
export const mapaAPI = {
  obterDados: async (data?: string): Promise<DadosMapa[]> => {
    const params = new URLSearchParams();
    if (data) params.append('data', data);

    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await fetchWithAuth(`/mapa${query}`);
    return response.json();
  },
};

// API de KML
export const kmlAPI = {
  exportar: async (data_inicio?: string, data_fim?: string): Promise<Blob> => {
    const params = new URLSearchParams();
    if (data_inicio) params.append('data_inicio', data_inicio);
    if (data_fim) params.append('data_fim', data_fim);

    const query = params.toString() ? `?${params.toString()}` : '';
    const token = await getAuthToken();
    
    try {
      const response = await fetch(`${API_BASE_URL}/kml/export${query}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Se for erro 401 (não autorizado), limpa o token
        if (response.status === 401) {
          await AsyncStorage.removeItem('token');
          // Atualiza o AuthContext imediatamente
          await refreshAuthToken();
          throw new Error('Sessão expirada. Por favor, faça login novamente.');
        }

        const error = await response.json().catch(() => ({ erro: 'Erro desconhecido' }));
        throw new Error(error.erro || `Erro ${response.status}`);
      }

      return response.blob();
    } catch (error: any) {
      // Captura erros de rede
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Erro de conexão: Verifique se o servidor está acessível e sua conexão com a internet');
      }
      
      if (error instanceof Error) {
        throw error;
      }
      
      throw new Error(error?.message || 'Erro desconhecido ao exportar KML');
    }
  },
};
