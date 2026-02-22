import { obterPerfil, atualizarPerfil, alterarSenha } from '../services/perfil.service.js';
import { auth } from '../middlewares/auth.middleware.js';

export async function getPerfil(req, res) {
  try {
    const usuarioId = req.user?.id;
    
    if (!usuarioId) {
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }
    
    const dados = await obterPerfil(usuarioId);
    res.json(dados);
  } catch (error) {
    console.error('Erro ao obter perfil:', error);
    
    const errorMessage = error?.message || 'Erro desconhecido ao obter perfil';
    const statusCode = error?.code === 'ECONNREFUSED' || error?.code === 'ENOTFOUND' 
      ? 503 
      : error?.statusCode || 500;
    
    res.status(statusCode).json({ 
      erro: errorMessage,
      detalhes: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

export async function updatePerfil(req, res) {
  try {
    const usuarioId = req.user?.id;
    
    if (!usuarioId) {
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }
    
    const { nome, email } = req.body;
    
    if (!nome || !email) {
      return res.status(400).json({ erro: 'Nome e email são obrigatórios' });
    }
    
    const dados = await atualizarPerfil(usuarioId, { nome, email });
    res.json(dados);
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    
    const errorMessage = error?.message || 'Erro desconhecido ao atualizar perfil';
    const statusCode = error?.code === 'ECONNREFUSED' || error?.code === 'ENOTFOUND' 
      ? 503 
      : error?.statusCode || 500;
    
    res.status(statusCode).json({ 
      erro: errorMessage,
      detalhes: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

export async function changePassword(req, res) {
  try {
    const usuarioId = req.user?.id;
    
    if (!usuarioId) {
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }
    
    const { senhaAtual, novaSenha } = req.body;
    
    if (!senhaAtual || !novaSenha) {
      return res.status(400).json({ erro: 'Senha atual e nova senha são obrigatórias' });
    }
    
    if (novaSenha.length < 6) {
      return res.status(400).json({ erro: 'A nova senha deve ter no mínimo 6 caracteres' });
    }
    
    await alterarSenha(usuarioId, senhaAtual, novaSenha);
    res.json({ mensagem: 'Senha alterada com sucesso' });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    
    const errorMessage = error?.message || 'Erro desconhecido ao alterar senha';
    const statusCode = error?.statusCode || 500;
    
    res.status(statusCode).json({ 
      erro: errorMessage,
      detalhes: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
