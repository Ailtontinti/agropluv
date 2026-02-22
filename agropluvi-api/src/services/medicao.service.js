import { pool } from '../db/index.js';

export async function listarMedicoes(filtros, usuarioId) {
  const { pluviometro_id, data_inicio, data_fim } = filtros;
  
  let query = `
    SELECT m.id, m.pluviometro_id, m.data, m.chuva_mm, m.observacoes, 
           m.created_at, m.updated_at,
           p.nome as pluviometro_nome, p.latitude, p.longitude
    FROM medicoes m
    INNER JOIN pluviometros p ON m.pluviometro_id = p.id
    WHERE p.usuario_id = $1
  `;
  
  const params = [usuarioId];
  let paramIndex = 2;
  
  if (pluviometro_id) {
    query += ` AND m.pluviometro_id = $${paramIndex}`;
    params.push(pluviometro_id);
    paramIndex++;
  }
  
  if (data_inicio) {
    query += ` AND m.data >= $${paramIndex}`;
    params.push(data_inicio);
    paramIndex++;
  }
  
  if (data_fim) {
    query += ` AND m.data <= $${paramIndex}`;
    params.push(data_fim);
    paramIndex++;
  }
  
  query += ` ORDER BY m.data DESC, p.nome ASC`;
  
  const result = await pool.query(query, params);
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  return result.rows.map(row => ({
    ...row,
    chuva_mm: row.chuva_mm != null ? Number(row.chuva_mm) : 0,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  }));
}

export async function obterMedicao(id, usuarioId) {
  const result = await pool.query(
    `SELECT m.id, m.pluviometro_id, m.data, m.chuva_mm, m.observacoes,
            m.created_at, m.updated_at,
            p.nome as pluviometro_nome, p.latitude, p.longitude
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE m.id = $1 AND p.usuario_id = $2`,
    [id, usuarioId]
  );
  if (!result.rows[0]) return null;
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = result.rows[0];
  return {
    ...row,
    chuva_mm: row.chuva_mm != null ? Number(row.chuva_mm) : 0,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function criarMedicao(dados, usuarioId) {
  const { pluviometro_id, data, chuva_mm, observacoes } = dados;
  
  // Verificar se o pluviômetro pertence ao usuário
  const pluviometro = await pool.query(
    `SELECT id FROM pluviometros WHERE id = $1 AND usuario_id = $2`,
    [pluviometro_id, usuarioId]
  );
  
  if (pluviometro.rows.length === 0) {
    throw new Error('Pluviômetro não encontrado ou não pertence ao usuário');
  }
  
  const result = await pool.query(
    `INSERT INTO medicoes (pluviometro_id, data, chuva_mm, observacoes, usuario_id)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (pluviometro_id, data)
     DO UPDATE SET chuva_mm = $3, observacoes = $4, updated_at = NOW()
     RETURNING id, pluviometro_id, data, chuva_mm, observacoes, created_at, updated_at`,
    [pluviometro_id, data, chuva_mm, observacoes || null, usuarioId]
  );
  
  // Buscar dados completos com nome do pluviômetro
  const medicaoCompleta = await pool.query(
    `SELECT m.id, m.pluviometro_id, m.data, m.chuva_mm, m.observacoes,
            m.created_at, m.updated_at,
            p.nome as pluviometro_nome, p.latitude, p.longitude
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE m.id = $1`,
    [result.rows[0].id]
  );
  
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = medicaoCompleta.rows[0];
  return {
    ...row,
    chuva_mm: row.chuva_mm != null ? Number(row.chuva_mm) : 0,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function atualizarMedicao(id, dados, usuarioId) {
  const { chuva_mm, observacoes } = dados;
  
  const result = await pool.query(
    `UPDATE medicoes
     SET chuva_mm = $1, observacoes = $2, updated_at = NOW()
     WHERE id = $3 AND usuario_id = $4
     RETURNING id, pluviometro_id, data, chuva_mm, observacoes, created_at, updated_at`,
    [chuva_mm, observacoes || null, id, usuarioId]
  );
  
  if (!result.rows[0]) return null;
  
  // Buscar dados completos com nome do pluviômetro
  const medicaoCompleta = await pool.query(
    `SELECT m.id, m.pluviometro_id, m.data, m.chuva_mm, m.observacoes,
            m.created_at, m.updated_at,
            p.nome as pluviometro_nome, p.latitude, p.longitude
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE m.id = $1`,
    [id]
  );
  
  if (!medicaoCompleta.rows[0]) return null;
  
  // Converter DECIMAL para número (PostgreSQL retorna como string)
  const row = medicaoCompleta.rows[0];
  return {
    ...row,
    chuva_mm: row.chuva_mm != null ? Number(row.chuva_mm) : 0,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export async function deletarMedicao(id, usuarioId) {
  const result = await pool.query(
    `DELETE FROM medicoes
     WHERE id = $1 AND usuario_id = $2
     RETURNING id`,
    [id, usuarioId]
  );
  
  return result.rows[0];
}
