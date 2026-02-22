import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Força o dotenv a buscar o arquivo na raiz do projeto (agropluvi-api/.env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const { Pool } = pkg;

console.log('\n🔍 Testando conexão com o banco de dados...\n');

// Mostrar configurações (sem mostrar a senha completa)
console.log('📋 Configurações detectadas:');
console.log(`   DB_USER: ${process.env.DB_USER || 'postgres (padrão)'}`);
console.log(`   DB_HOST: ${process.env.DB_HOST || 'localhost (padrão)'}`);
console.log(`   DB_DATABASE: ${process.env.DB_DATABASE || 'agropluvi (padrão)'}`);
console.log(`   DB_PASSWORD: ${process.env.DB_PASSWORD ? '***' + process.env.DB_PASSWORD.slice(-3) : 'senha123 (padrão)'}`);
console.log(`   DB_PORT: ${process.env.DB_PORT || '5432 (padrão)'}`);
console.log('');

// Usar a mesma configuração do db/index.js
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_DATABASE || 'agropluvi',
  password: String(process.env.DB_PASSWORD || 'senha123'),
  port: Number(process.env.DB_PORT) || 5432,
});

// Testar conexão
async function testarConexao() {
  try {
    console.log('🔄 Tentando conectar...\n');
    
    const client = await pool.connect();
    console.log('✅ Conexão estabelecida com sucesso!\n');
    
    // Testar query simples
    const result = await client.query('SELECT version()');
    console.log('📊 Versão do PostgreSQL:');
    console.log(`   ${result.rows[0].version}\n`);
    
    // Verificar se o banco existe
    const dbCheck = await client.query(`
      SELECT datname FROM pg_database WHERE datname = $1
    `, [process.env.DB_DATABASE || 'agropluvi']);
    
    if (dbCheck.rows.length === 0) {
      console.log('⚠️  O banco de dados não existe!');
      console.log(`   Banco procurado: ${process.env.DB_DATABASE || 'agropluvi'}`);
      console.log('\n💡 Execute o SQL para criar o banco:');
      console.log(`   CREATE DATABASE ${process.env.DB_DATABASE || 'agropluvi'};`);
    } else {
      console.log(`✅ Banco de dados "${process.env.DB_DATABASE || 'agropluvi'}" existe!\n`);
    }
    
    // Verificar se a tabela usuarios existe
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'usuarios'
      );
    `);
    
    if (tableCheck.rows[0].exists) {
      console.log('✅ Tabela "usuarios" existe!\n');
      
      // Verificar estrutura
      const columns = await client.query(`
        SELECT column_name, data_type
        FROM information_schema.columns
        WHERE table_name = 'usuarios'
        ORDER BY ordinal_position;
      `);
      
      console.log('📋 Estrutura da tabela usuarios:');
      columns.rows.forEach(col => {
        console.log(`   - ${col.column_name} (${col.data_type})`);
      });
      console.log('');
      
      // Contar usuários
      const count = await client.query('SELECT COUNT(*) as total FROM usuarios');
      console.log(`📊 Total de usuários: ${count.rows[0].total}\n`);
    } else {
      console.log('⚠️  Tabela "usuarios" não existe!\n');
      console.log('💡 Execute o SQL para criar a tabela:');
      console.log(`
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
      `);
    }
    
    client.release();
    console.log('✅ Teste de conexão concluído com sucesso!');
    process.exit(0);
    
  } catch (err) {
    console.error('\n❌ Erro ao conectar ao banco de dados:\n');
    console.error(`   Tipo: ${err.code || 'Desconhecido'}`);
    console.error(`   Mensagem: ${err.message}\n`);
    
    // Diagnósticos específicos
    if (err.code === 'ECONNREFUSED') {
      console.error('🔴 Problema: Servidor PostgreSQL não está rodando ou não está acessível.\n');
      console.error('💡 Soluções:');
      console.error('   1. Verifique se o PostgreSQL está rodando:');
      console.error('      - Docker: docker ps | grep postgres');
      console.error('      - Windows: Verifique serviços do Windows');
      console.error('      - Linux: sudo systemctl status postgresql\n');
      console.error('   2. Se estiver usando Docker, inicie o container:');
      console.error('      docker start postgres-agropluvi\n');
      console.error('   3. Verifique se o IP/HOST está correto no arquivo .env');
      console.error('      - Se Docker com porta mapeada: DB_HOST=localhost');
      console.error('      - Se Docker sem porta mapeada: DB_HOST=<IP_DO_CONTAINER>\n');
    } else if (err.code === '28P01') {
      console.error('🔴 Problema: Autenticação falhou (usuário ou senha incorretos).\n');
      console.error('💡 Verifique no arquivo .env:');
      console.error('   - DB_USER');
      console.error('   - DB_PASSWORD\n');
    } else if (err.code === '3D000') {
      console.error('🔴 Problema: Banco de dados não existe.\n');
      console.error('💡 Execute o SQL para criar o banco:');
      console.error(`   CREATE DATABASE ${process.env.DB_DATABASE || 'agropluvi'};\n`);
    } else if (err.code === 'ENOTFOUND') {
      console.error('🔴 Problema: Host não encontrado.\n');
      console.error('💡 Verifique o DB_HOST no arquivo .env');
      console.error('   - Se Docker: use "localhost" ou o IP do container');
      console.error('   - Se local: use "localhost"\n');
    } else {
      console.error('💡 Verifique:');
      console.error('   1. Se o arquivo .env existe na pasta agropluvi-api/');
      console.error('   2. Se as variáveis estão configuradas corretamente');
      console.error('   3. Se o PostgreSQL está rodando');
      console.error('   4. Se as credenciais estão corretas\n');
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

testarConexao();
