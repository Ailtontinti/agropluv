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

async function adicionarColunaSenha() {
  try {
    console.log('\n🔍 Verificando estrutura da tabela usuarios...\n');

    // Verificar se a coluna já existe
    const checkColumn = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'usuarios' AND column_name = 'senha';
    `);

    if (checkColumn.rows.length > 0) {
      console.log('✅ A coluna "senha" já existe na tabela usuarios!');
      process.exit(0);
    }

    console.log('⚠️  Coluna "senha" não encontrada. Adicionando...\n');

    // Adicionar a coluna
    await pool.query(`
      ALTER TABLE usuarios 
      ADD COLUMN senha VARCHAR(255);
    `);

    console.log('✅ Coluna "senha" adicionada com sucesso!\n');

    // Verificar quantos usuários precisam de senha
    const usuarios = await pool.query('SELECT id, email FROM usuarios WHERE senha IS NULL');
    
    if (usuarios.rows.length > 0) {
      console.log(`⚠️  ${usuarios.rows.length} usuário(s) sem senha definida:\n`);
      usuarios.rows.forEach(u => {
        console.log(`   - ${u.email} (ID: ${u.id})`);
      });
      console.log('\n💡 Execute o script para resetar as senhas:');
      console.log('   node scripts/fixPasswords.js');
    } else {
      console.log('✅ Todos os usuários já têm senha definida.');
    }

    process.exit(0);
  } catch (err) {
    console.error('\n❌ Erro ao adicionar coluna:', err.message);
    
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

adicionarColunaSenha();
