import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { pool } from '../db/index.js';
import { auth } from '../middlewares/auth.middleware.js';
import * as perfilController from '../controllers/perfil.controller.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    // Validação de entrada
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Email e senha são obrigatórios' });
    }

    // Verificar se JWT_SECRET está configurado
    if (!process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET não está configurado no arquivo .env');
      return res.status(500).json({ erro: 'Erro de configuração do servidor' });
    }

    // Buscar usuário no banco
    let result;
    try {
      result = await pool.query(
        'SELECT * FROM usuarios WHERE email = $1',
        [email]
      );
    } catch (dbError) {
      console.error('❌ Erro ao consultar banco de dados:', dbError.message);
      return res.status(500).json({ erro: 'Erro ao conectar com o banco de dados' });
    }

    const usuario = result.rows[0];
    if (!usuario) {
      return res.status(401).json({ erro: 'Credenciais inválidas' });
    }

    // Verificar senha
    let senhaValida;
    try {
      // Verificar se a senha no banco está no formato bcrypt
      if (!usuario.senha || !usuario.senha.startsWith('$2')) {
        console.error('❌ Senha no banco não está no formato bcrypt válido');
        console.error('   Formato esperado: $2a$ ou $2b$');
        console.error('   Formato encontrado:', usuario.senha ? usuario.senha.substring(0, 10) + '...' : 'null');
        return res.status(500).json({ 
          erro: 'Erro: Senha no banco de dados não está no formato correto. Execute o script de resetar senha.' 
        });
      }

      senhaValida = await bcrypt.compare(senha, usuario.senha);
    } catch (bcryptError) {
      console.error('❌ Erro ao comparar senha:', bcryptError.message);
      console.error('   Tipo do erro:', bcryptError.name);
      console.error('   Stack:', bcryptError.stack);
      return res.status(500).json({ 
        erro: 'Erro ao processar autenticação',
        detalhes: process.env.NODE_ENV === 'development' ? bcryptError.message : undefined
      });
    }

    if (!senhaValida) {
      return res.status(401).json({ erro: 'Credenciais inválidas' });
    }

    // Gerar token
    let token;
    try {
      token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );
    } catch (jwtError) {
      console.error('❌ Erro ao gerar token JWT:', jwtError.message);
      return res.status(500).json({ erro: 'Erro ao gerar token de autenticação' });
    }

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    });
  } catch (error) {
    console.error('❌ Erro inesperado no login:', error);
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
});

// Rotas de perfil (requerem autenticação)
router.get('/perfil', auth, perfilController.getPerfil);
router.put('/perfil', auth, perfilController.updatePerfil);
router.put('/perfil/senha', auth, perfilController.changePassword);

export default router;