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

async function verificarTabelaPluviometros() {
  try {
    console.log('\n🔍 Verificando tabela pluviometros...\n');

    // Verificar se a tabela existe
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'pluviometros'
      );
    `);

    if (!tableCheck.rows[0].exists) {
      console.log('❌ A tabela "pluviometros" não existe!\n');
      console.log('💡 Execute a migration para criar a tabela:\n');
      console.log('   Opção 1: Via Docker');
      console.log('   docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/001_create_pluviometros.sql\n');
      console.log('   Opção 2: Via psql local');
      console.log('   psql -h localhost -U postgres -d agropluvi -f migrations/001_create_pluviometros.sql\n');
      process.exit(1);
    }

    console.log('✅ Tabela "pluviometros" existe!\n');

    // Verificar estrutura
    const columns = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'pluviometros'
      ORDER BY ordinal_position;
    `);

    console.log('📋 Estrutura da tabela:\n');
    columns.rows.forEach(col => {
      const nullable = col.is_nullable === 'YES' ? '(nullable)' : '(NOT NULL)';
      console.log(`   - ${col.column_name}: ${col.data_type} ${nullable}`);
    });

    // Verificar se há pluviômetros
    const count = await pool.query('SELECT COUNT(*) as total FROM pluviometros');
    console.log(`\n📊 Total de pluviômetros cadastrados: ${count.rows[0].total}\n`);

    // Verificar foreign key
    const fkCheck = await pool.query(`
      SELECT 
        tc.constraint_name, 
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name 
      FROM information_schema.table_constraints AS tc 
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY' 
        AND tc.table_name='pluviometros';
    `);

    if (fkCheck.rows.length > 0) {
      console.log('✅ Foreign key configurada:');
      fkCheck.rows.forEach(fk => {
        console.log(`   ${fk.column_name} -> ${fk.foreign_table_name}.${fk.foreign_column_name}`);
      });
      console.log('');
    }

    console.log('✅ Verificação concluída com sucesso!\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Erro ao verificar tabela:', err.message);
    
    if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
      console.error('\n💡 Erro de conexão com o banco de dados.');
      console.error('   Verifique se o PostgreSQL está rodando e se as credenciais no .env estão corretas.\n');
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

verificarTabelaPluviometros();
