import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';

type AuthContextType = {
  token: string | null;
  signIn: (email: string, senha: string) => Promise<void>;
  signOut: () => void;
  refreshToken: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Variável global para armazenar a função de refresh (para acesso externo)
let globalRefreshToken: (() => Promise<void>) | null = null;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);

  const refreshToken = async () => {
    const currentToken = await AsyncStorage.getItem('token');
    setToken(currentToken);
  };

  useEffect(() => {
    // Carrega o token inicial
    refreshToken();

    // Expõe a função globalmente para acesso externo
    globalRefreshToken = refreshToken;

    // Listener para mudanças no token (quando é removido externamente)
    // Verifica mais frequentemente para resposta mais rápida
    const interval = setInterval(refreshToken, 500);

    return () => {
      clearInterval(interval);
      globalRefreshToken = null;
    };
  }, []);

  async function signIn(email: string, senha: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      if (!res.ok) {
        let errorMessage = 'Erro ao fazer login';
        
        try {
          const error = await res.json();
          errorMessage = error.erro || error.message || errorMessage;
        } catch (parseError) {
          // Se não conseguir parsear o JSON, usa mensagem padrão baseada no status
          if (res.status === 401) {
            errorMessage = 'Credenciais inválidas. Verifique seu email e senha.';
          } else if (res.status === 500) {
            errorMessage = 'Erro no servidor. Tente novamente mais tarde.';
          } else {
            errorMessage = `Erro ${res.status}: ${res.statusText}`;
          }
        }
        
        throw new Error(errorMessage);
      }

      const data = await res.json();
      
      if (!data.token) {
        throw new Error('Token não recebido do servidor');
      }

      await AsyncStorage.setItem('token', data.token);
      setToken(data.token);
    } catch (error: any) {
      // Captura erros de rede (fetch falhou completamente)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error(`Erro de conexão: Verifique se o servidor está rodando e se o IP em src/config/api.ts está correto (${API_BASE_URL}).`);
      }
      
      // Se já é um Error com mensagem, re-lança
      if (error instanceof Error) {
        throw error;
      }
      
      // Caso contrário, cria um novo erro
      throw new Error(error?.message || 'Erro desconhecido ao fazer login');
    }
  }

  function signOut() {
    AsyncStorage.removeItem('token');
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, signIn, signOut, refreshToken }}>
      {children}
    </AuthContext.Provider>
  );
}

// Função exportada para uso externo (ex: api.ts)
export async function refreshAuthToken() {
  if (globalRefreshToken) {
    await globalRefreshToken();
  }
}

export function useAuth() {
  return useContext(AuthContext);
}
