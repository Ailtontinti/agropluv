import bcrypt from 'bcrypt';
import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Força o dotenv a buscar o arquivo na raiz do projeto (agropluvi-api/.env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const { Pool } = pkg;

// Usar a mesma configuração do db/index.js
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_DATABASE || 'agropluvi',
  password: String(process.env.DB_PASSWORD || 'senha123'),
  port: Number(process.env.DB_PORT) || 5432,
});

async function criarUsuario() {
  const nome = 'Administrador';
  const email = 'admin@agropluvi.com';
  const senha = '123456'; // senha em texto puro (APENAS AQUI)

  try {
    // Verificar se o usuário já existe
    const checkResult = await pool.query(
      'SELECT id, email FROM usuarios WHERE email = $1',
      [email]
    );

    if (checkResult.rows.length > 0) {
      console.log('⚠️  Usuário já existe no banco de dados!');
      console.log(`   Email: ${email}`);
      console.log(`   Senha: ${senha}`);
      console.log('\n💡 Use estas credenciais para fazer login.');
      process.exit(0);
    }

    // 🔐 criptografar a senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // salvar no banco
    await pool.query(
      'INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3)',
      [nome, email, senhaHash]
    );

    console.log('✅ Usuário criado com sucesso!');
    console.log('\n📋 Credenciais:');
    console.log(`   Email: ${email}`);
    console.log(`   Senha: ${senha}`);
    console.log('\n💡 Use estas credenciais para fazer login no app.');
    process.exit(0);
  } catch (err) {
    if (err.code === '23505') { // Código de erro para violação de constraint única
      console.log('⚠️  Usuário já existe no banco de dados!');
      console.log(`   Email: ${email}`);
      console.log(`   Senha: ${senha}`);
      console.log('\n💡 Use estas credenciais para fazer login.');
      process.exit(0);
    }
    
    // Se for erro de coluna não existe, mostrar ajuda
    if (err.code === '42703') {
      console.error('\n❌ Erro: A coluna "senha" não existe na tabela "usuarios"');
      console.error('\n💡 Execute o script de verificação:');
      console.error('   node scripts/checkTable.js');
      console.error('\n💡 Ou execute o SQL para criar/corrigir a tabela:');
      console.error(`
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Se a tabela já existe mas falta a coluna senha:
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS senha VARCHAR(255);
      `);
      process.exit(1);
    }
    
    throw err;
  }
}

criarUsuario().catch(err => {
  console.error('❌ Erro ao criar usuário:', err);
  process.exit(1);
});