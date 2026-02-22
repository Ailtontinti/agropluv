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

async function mostrarUsuarios() {
  try {
    console.log('\n🔍 Buscando usuários cadastrados...\n');

    // Listar todos os usuários
    const result = await pool.query(
      'SELECT id, nome, email, created_at FROM usuarios ORDER BY id ASC'
    );

    if (result.rows.length === 0) {
      console.log('⚠️  Nenhum usuário cadastrado no banco de dados.');
      console.log('\n💡 Para criar um usuário, execute:');
      console.log('   node scripts/createUser.js');
      process.exit(0);
    }

    console.log(`📋 Total de usuários cadastrados: ${result.rows.length}\n`);
    console.log('═'.repeat(60));
    
    result.rows.forEach((usuario, index) => {
      console.log(`\n${index + 1}. ID: ${usuario.id}`);
      console.log(`   Nome: ${usuario.nome}`);
      console.log(`   Email: ${usuario.email}`);
      console.log(`   Criado em: ${new Date(usuario.created_at).toLocaleString('pt-BR')}`);
    });

    console.log('\n' + '═'.repeat(60));
    console.log('\n💡 Para resetar a senha de um usuário, execute:');
    console.log('   node scripts/resetPassword.js');
    console.log('\n💡 Para criar um novo usuário, execute:');
    console.log('   node scripts/createUser.js');

    process.exit(0);
  } catch (err) {
    console.error('\n❌ Erro ao listar usuários:', err.message);
    
    if (err.code === '42P01') {
      console.error('\n💡 A tabela "usuarios" não existe!');
      console.error('   Execute o SQL para criar a tabela:');
      console.error(`
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
      `);
    }
    
    process.exit(1);
  }
}

mostrarUsuarios();
