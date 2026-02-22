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

async function verificarTabela() {
  try {
    // Verificar se a tabela existe
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'usuarios'
      );
    `);

    if (!tableCheck.rows[0].exists) {
      console.log('❌ A tabela "usuarios" não existe!');
      console.log('\n💡 Execute o seguinte SQL para criar a tabela:');
      console.log(`
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
      `);
      process.exit(1);
    }

    // Verificar estrutura da tabela
    const columns = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'usuarios'
      ORDER BY ordinal_position;
    `);

    console.log('\n📋 Estrutura da tabela "usuarios":\n');
    columns.rows.forEach(col => {
      console.log(`  - ${col.column_name} (${col.data_type}) ${col.is_nullable === 'NO' ? 'NOT NULL' : ''}`);
    });

    // Verificar se a coluna senha existe
    const senhaColumn = columns.rows.find(col => 
      col.column_name.toLowerCase() === 'senha' || 
      col.column_name.toLowerCase() === 'password'
    );

    if (!senhaColumn) {
      console.log('\n❌ Coluna de senha não encontrada!');
      console.log('   Colunas encontradas:', columns.rows.map(c => c.column_name).join(', '));
      console.log('\n💡 Você precisa adicionar a coluna "senha" à tabela.');
      process.exit(1);
    }

    console.log(`\n✅ Coluna de senha encontrada: "${senhaColumn.column_name}"`);
    
    // Verificar dados existentes
    const usuarios = await pool.query('SELECT id, nome, email FROM usuarios LIMIT 5');
    console.log(`\n📊 Usuários cadastrados: ${usuarios.rows.length}`);
    if (usuarios.rows.length > 0) {
      usuarios.rows.forEach(u => {
        console.log(`   - ${u.email} (${u.nome})`);
      });
    }

    process.exit(0);
  } catch (err) {
    console.error('❌ Erro ao verificar tabela:', err.message);
    process.exit(1);
  }
}

verificarTabela();
