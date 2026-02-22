import { pool } from '../db/index.js';

export async function listarTalhoes(usuarioId) {
  const result = await pool.query(
    `SELECT id, nome, area_hectares, descricao, latitude, longitude, created_at, updated_at
     FROM talhoes
     WHERE usuario_id = $1
     ORDER BY nome ASC`,
    [usuarioId]
  );
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  return result.rows.map(row => ({
    ...row,
    area_hectares: row.area_hectares != null ? Number(row.area_hectares) : null,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  }));
}

export async function obterTalhao(id, usuarioId) {
  const result = await pool.query(
    `SELECT id, nome, area_hectares, descricao, latitude, longitude, created_at, updated_at
     FROM talhoes
     WHERE id = $1 AND usuario_id = $2`,
    [id, usuarioId]
  );
  if (!result.rows[0]) return null;
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = result.rows[0];
  return {
    ...row,
    area_hectares: row.area_hectares != null ? Number(row.area_hectares) : null,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function criarTalhao(dados, usuarioId) {
  const { nome, area_hectares, descricao, latitude, longitude } = dados;
  
  const result = await pool.query(
    `INSERT INTO talhoes (nome, area_hectares, descricao, latitude, longitude, usuario_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, nome, area_hectares, descricao, latitude, longitude, created_at, updated_at`,
    [nome, area_hectares || null, descricao || null, latitude || null, longitude || null, usuarioId]
  );
  
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = result.rows[0];
  return {
    ...row,
    area_hectares: row.area_hectares != null ? Number(row.area_hectares) : null,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function atualizarTalhao(id, dados, usuarioId) {
  const { nome, area_hectares, descricao, latitude, longitude } = dados;
  
  const result = await pool.query(
    `UPDATE talhoes
     SET nome = $1, area_hectares = $2, descricao = $3, latitude = $4, longitude = $5, updated_at = NOW()
     WHERE id = $6 AND usuario_id = $7
     RETURNING id, nome, area_hectares, descricao, latitude, longitude, created_at, updated_at`,
    [nome, area_hectares || null, descricao || null, latitude || null, longitude || null, id, usuarioId]
  );
  
  if (!result.rows[0]) return null;
  
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = result.rows[0];
  return {
    ...row,
    area_hectares: row.area_hectares != null ? Number(row.area_hectares) : null,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function deletarTalhao(id, usuarioId) {
  const result = await pool.query(
    `DELETE FROM talhoes
     WHERE id = $1 AND usuario_id = $2
     RETURNING id`,
    [id, usuarioId]
  );
  
  return result.rows[0];
}
