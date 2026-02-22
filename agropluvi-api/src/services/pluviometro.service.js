import { pool } from '../db/index.js';

export async function listarPluviometros(usuarioId) {
  const result = await pool.query(
    `SELECT id, nome, latitude, longitude, descricao, created_at, updated_at
     FROM pluviometros
     WHERE usuario_id = $1
     ORDER BY nome ASC`,
    [usuarioId]
  );
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  return result.rows.map(row => ({
    ...row,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  }));
}

export async function obterPluviometro(id, usuarioId) {
  const result = await pool.query(
    `SELECT id, nome, latitude, longitude, descricao, created_at, updated_at
     FROM pluviometros
     WHERE id = $1 AND usuario_id = $2`,
    [id, usuarioId]
  );
  if (!result.rows[0]) return null;
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = result.rows[0];
  return {
    ...row,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function criarPluviometro(dados, usuarioId) {
  const { nome, latitude, longitude, descricao } = dados;
  
  console.log('🔧 Serviço: Criando pluviômetro...');
  console.log('🔧 Dados recebidos:', { nome, latitude, longitude, descricao, usuarioId });
  
  try {
    const result = await pool.query(
      `INSERT INTO pluviometros (nome, latitude, longitude, descricao, usuario_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, latitude, longitude, descricao, created_at, updated_at`,
      [nome, latitude, longitude, descricao || null, usuarioId]
    );
    
    console.log('✅ Serviço: Query executada com sucesso');
    console.log('✅ Serviço: Resultado:', result.rows[0]);
    
    // Converter DECIMAL para número (PostgreSQL retorna como string)
    const row = result.rows[0];
    const pluviometroRetornado = {
      ...row,
      latitude: row.latitude != null ? Number(row.latitude) : null,
      longitude: row.longitude != null ? Number(row.longitude) : null,
    };
    
    console.log('✅ Serviço: Pluviômetro formatado:', pluviometroRetornado);
    return pluviometroRetornado;
  } catch (error) {
    console.error('❌ Serviço: Erro ao executar query:', error);
    console.error('❌ Serviço: Código do erro:', error.code);
    console.error('❌ Serviço: Mensagem do erro:', error.message);
    console.error('❌ Serviço: Stack trace:', error.stack);
    throw error;
  }
}

export async function atualizarPluviometro(id, dados, usuarioId) {
  const { nome, latitude, longitude, descricao } = dados;
  
  const result = await pool.query(
    `UPDATE pluviometros
     SET nome = $1, latitude = $2, longitude = $3, descricao = $4, updated_at = NOW()
     WHERE id = $5 AND usuario_id = $6
     RETURNING id, nome, latitude, longitude, descricao, created_at, updated_at`,
    [nome, latitude, longitude, descricao || null, id, usuarioId]
  );
  
  if (!result.rows[0]) return null;
  
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = result.rows[0];
  return {
    ...row,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function deletarPluviometro(id, usuarioId) {
  const result = await pool.query(
    `DELETE FROM pluviometros
     WHERE id = $1 AND usuario_id = $2
     RETURNING id`,
    [id, usuarioId]
  );
  
  return result.rows[0];
}
