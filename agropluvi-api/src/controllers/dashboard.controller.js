import { obterDashboard } from '../services/dashboard.service.js';
import { auth } from '../middlewares/auth.middleware.js';

export async function getDashboard(req, res) {
  try {
    // Se tiver usuário autenticado, usar seus dados
    const usuarioId = req.user?.id;
    
    if (!usuarioId) {
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }
    
    const dados = await obterDashboard(usuarioId);
    res.json(dados);
  } catch (error) {
    console.error('Erro ao obter dashboard:', error);
    
    // Retorna mensagem de erro mais específica
    const errorMessage = error?.message || 'Erro desconhecido ao obter dashboard';
    const statusCode = error?.code === 'ECONNREFUSED' || error?.code === 'ENOTFOUND' 
      ? 503 
      : error?.statusCode || 500;
    
    res.status(statusCode).json({ 
      erro: errorMessage,
      detalhes: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}