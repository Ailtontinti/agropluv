import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Força o dotenv a buscar o arquivo na raiz do projeto (agropluvi-api/.env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const { Pool } = pkg;

// Configuração do pool de conexões
let poolConfig;

if (process.env.DATABASE_URL) {
  poolConfig = {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
} else {
  poolConfig = {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_DATABASE || 'agropluvi',
    password: String(process.env.DB_PASSWORD || 'senha123'),
    port: Number(process.env.DB_PORT) || 5432,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

const pool = new Pool(poolConfig);

async function testarSalvarPluviometro() {
  try {
    console.log('\n🧪 Testando salvamento de pluviômetro...\n');

    // 1. Verificar se a tabela existe
    console.log('1️⃣ Verificando se a tabela existe...');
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
      console.log('   docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/001_create_pluviometros.sql\n');
      process.exit(1);
    }
    console.log('✅ Tabela existe!\n');

    // 2. Verificar se existe pelo menos um usuário
    console.log('2️⃣ Verificando se existe usuário...');
    const usuarios = await pool.query('SELECT id, nome, email FROM usuarios LIMIT 1');
    
    if (usuarios.rows.length === 0) {
      console.log('❌ Nenhum usuário encontrado no banco!\n');
      console.log('💡 Crie um usuário primeiro:\n');
      console.log('   node scripts/createUser.js\n');
      process.exit(1);
    }
    
    const usuarioId = usuarios.rows[0].id;
    console.log(`✅ Usuário encontrado: ${usuarios.rows[0].nome} (ID: ${usuarioId})\n`);

    // 3. Tentar inserir um pluviômetro de teste
    console.log('3️⃣ Tentando inserir pluviômetro de teste...');
    const dadosTeste = {
      nome: 'Pluviômetro Teste ' + Date.now(),
      latitude: -23.5505,
      longitude: -46.6333,
      descricao: 'Pluviômetro criado pelo script de teste',
      usuario_id: usuarioId
    };

    console.log('📦 Dados do teste:', dadosTeste);

    const result = await pool.query(
      `INSERT INTO pluviometros (nome, latitude, longitude, descricao, usuario_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, latitude, longitude, descricao, created_at, updated_at`,
      [dadosTeste.nome, dadosTeste.latitude, dadosTeste.longitude, dadosTeste.descricao, dadosTeste.usuario_id]
    );

    console.log('✅ Pluviômetro inserido com sucesso!');
    console.log('📊 Dados inseridos:', result.rows[0]);
    console.log('\n');

    // 4. Verificar se foi salvo corretamente
    console.log('4️⃣ Verificando se foi salvo corretamente...');
    const verificar = await pool.query(
      'SELECT * FROM pluviometros WHERE id = $1',
      [result.rows[0].id]
    );

    if (verificar.rows.length > 0) {
      console.log('✅ Pluviômetro encontrado no banco!');
      console.log('📊 Dados:', verificar.rows[0]);
    } else {
      console.log('❌ Pluviômetro não foi encontrado após inserção!');
    }

    // 5. Limpar o teste (opcional)
    console.log('\n5️⃣ Removendo pluviômetro de teste...');
    await pool.query('DELETE FROM pluviometros WHERE id = $1', [result.rows[0].id]);
    console.log('✅ Pluviômetro de teste removido\n');

    console.log('✅ Todos os testes passaram! O salvamento está funcionando corretamente.\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Erro durante o teste:', err.message);
    console.error('❌ Código do erro:', err.code);
    console.error('❌ Stack trace:', err.stack);
    
    if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
      console.error('\n💡 Erro de conexão com o banco de dados.');
      console.error('   Verifique se o PostgreSQL está rodando e se as credenciais no .env estão corretas.\n');
    }
    
    if (err.code === '42P01') {
      console.error('\n💡 Tabela não existe. Execute a migration:\n');
      console.error('   docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/001_create_pluviometros.sql\n');
    }
    
    if (err.code === '23503') {
      console.error('\n💡 Erro de foreign key. Verifique se o usuário existe.\n');
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

testarSalvarPluviometro();
