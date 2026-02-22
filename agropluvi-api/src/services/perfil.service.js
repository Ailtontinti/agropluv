import { pool } from '../db/index.js';
import bcrypt from 'bcrypt';

export async function obterPerfil(usuarioId) {
  if (!usuarioId) {
    throw new Error('Usuário ID é obrigatório');
  }

  try {
    const result = await pool.query(
      'SELECT id, nome, email, created_at FROM usuarios WHERE id = $1',
      [usuarioId]
    );

    if (result.rows.length === 0) {
      throw new Error('Usuário não encontrado');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Erro ao obter perfil do banco de dados:', error);
    
    // Se for erro de conexão com o banco
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Erro de conexão com o banco de dados. Verifique se o servidor está rodando.');
    }
    
    // Se for erro de SQL
    if (error.code && error.code.startsWith('42')) {
      throw new Error(`Erro na consulta SQL: ${error.message}`);
    }
    
    // Outros erros
    throw new Error(`Erro ao processar dados do perfil: ${error.message}`);
  }
}

export async function atualizarPerfil(usuarioId, dados) {
  if (!usuarioId) {
    throw new Error('Usuário ID é obrigatório');
  }

  if (!dados.nome || !dados.email) {
    throw new Error('Nome e email são obrigatórios');
  }

  try {
    // Verificar se o email já está em uso por outro usuário
    const emailCheck = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1 AND id != $2',
      [dados.email, usuarioId]
    );

    if (emailCheck.rows.length > 0) {
      throw new Error('Este email já está em uso por outro usuário');
    }

    // Atualizar perfil
    const result = await pool.query(
      'UPDATE usuarios SET nome = $1, email = $2, updated_at = NOW() WHERE id = $3 RETURNING id, nome, email, created_at',
      [dados.nome, dados.email, usuarioId]
    );

    if (result.rows.length === 0) {
      throw new Error('Usuário não encontrado');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Erro ao atualizar perfil no banco de dados:', error);
    
    // Se for erro de conexão com o banco
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Erro de conexão com o banco de dados. Verifique se o servidor está rodando.');
    }
    
    // Se for erro de SQL
    if (error.code && error.code.startsWith('42')) {
      throw new Error(`Erro na consulta SQL: ${error.message}`);
    }
    
    // Se já é um erro com mensagem específica (ex: email em uso), re-lança
    if (error.message.includes('email já está em uso')) {
      throw error;
    }
    
    // Outros erros
    throw new Error(`Erro ao atualizar perfil: ${error.message}`);
  }
}

export async function alterarSenha(usuarioId, senhaAtual, novaSenha) {
  if (!usuarioId) {
    throw new Error('Usuário ID é obrigatório');
  }

  if (!senhaAtual || !novaSenha) {
    throw new Error('Senha atual e nova senha são obrigatórias');
  }

  try {
    // Buscar usuário e senha atual
    const result = await pool.query(
      'SELECT senha FROM usuarios WHERE id = $1',
      [usuarioId]
    );

    if (result.rows.length === 0) {
      throw new Error('Usuário não encontrado');
    }

    const usuario = result.rows[0];

    // Verificar se a senha atual está correta
    if (!usuario.senha || !usuario.senha.startsWith('$2')) {
      throw new Error('Erro: Senha no banco de dados não está no formato correto');
    }

    const senhaValida = await bcrypt.compare(senhaAtual, usuario.senha);

    if (!senhaValida) {
      throw new Error('Senha atual incorreta');
    }

    // Criptografar nova senha
    const senhaHash = await bcrypt.hash(novaSenha, 10);

    // Atualizar senha
    await pool.query(
      'UPDATE usuarios SET senha = $1, updated_at = NOW() WHERE id = $2',
      [senhaHash, usuarioId]
    );

    return { mensagem: 'Senha alterada com sucesso' };
  } catch (error) {
    console.error('Erro ao alterar senha no banco de dados:', error);
    
    // Se for erro de conexão com o banco
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Erro de conexão com o banco de dados. Verifique se o servidor está rodando.');
    }
    
    // Se já é um erro com mensagem específica (ex: senha incorreta), re-lança
    if (error.message.includes('Senha atual incorreta') || error.message.includes('formato correto')) {
      throw error;
    }
    
    // Outros erros
    throw new Error(`Erro ao alterar senha: ${error.message}`);
  }
}
