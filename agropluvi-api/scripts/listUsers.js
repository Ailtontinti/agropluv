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

async function listarUsuarios() {
  try {
    const result = await pool.query(
      'SELECT id, nome, email, created_at FROM usuarios ORDER BY id ASC'
    );

    if (result.rows.length === 0) {
      console.log('⚠️  Nenhum usuário cadastrado no banco de dados.');
      console.log('\n💡 Para criar um usuário, execute:');
      console.log('   node scripts/createUser.js');
    } else {
      console.log('\n📋 Usuários cadastrados:\n');
      result.rows.forEach((usuario, index) => {
        console.log(`${index + 1}. ID: ${usuario.id}`);
        console.log(`   Nome: ${usuario.nome}`);
        console.log(`   Email: ${usuario.email}`);
        console.log(`   Criado em: ${new Date(usuario.created_at).toLocaleString('pt-BR')}`);
        console.log('');
      });
    }

    process.exit(0);
  } catch (err) {
    console.error('❌ Erro ao listar usuários:', err.message);
    process.exit(1);
  }
}

listarUsuarios();
