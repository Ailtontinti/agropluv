import pkg from 'pg';

const { Pool } = pkg;

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL não está definida no .env');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // necessário para Supabase
  },
});

pool.on('connect', () => {
  console.log('🟢 Conectado ao PostgreSQL (Supabase)');
});

pool.on('error', (err) => {
  console.error('🔴 Erro crítico no pool:', err.message);
  process.exit(1);
});

// Teste inicial de conexão
(async () => {
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error('🔴 Falha ao testar conexão:', err.message);
    process.exit(1);
  }
})();

export { pool };