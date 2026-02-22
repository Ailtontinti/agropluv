import { pool } from '../db/index.js';

/**
 * Obtém dados para o mapa de chuva
 * Retorna a última medição de cada pluviômetro ou média de um período específico
 */
export async function obterDadosMapa(usuarioId, dataFiltro = null) {
  let query;
  let params;

  if (dataFiltro) {
    // Se há filtro de data, retorna a medição de cada pluviômetro naquela data específica
    query = `
      SELECT 
        p.id as pluviometro_id,
        p.nome as pluviometro_nome,
        p.latitude,
        p.longitude,
        m.id as medicao_id,
        m.data,
        m.chuva_mm,
        m.observacoes
      FROM pluviometros p
      LEFT JOIN medicoes m ON m.pluviometro_id = p.id AND m.data = $2::date
      WHERE p.usuario_id = $1
        AND p.latitude IS NOT NULL
        AND p.longitude IS NOT NULL
      ORDER BY p.id
    `;
    params = [usuarioId, dataFiltro];
  } else {
    // Sem filtro, retorna a última medição de cada pluviômetro
    query = `
      SELECT DISTINCT ON (p.id)
        p.id as pluviometro_id,
        p.nome as pluviometro_nome,
        p.latitude,
        p.longitude,
        m.id as medicao_id,
        m.data,
        m.chuva_mm,
        m.observacoes
      FROM pluviometros p
      LEFT JOIN LATERAL (
        SELECT id, data, chuva_mm, observacoes
        FROM medicoes
        WHERE pluviometro_id = p.id
        ORDER BY data DESC
        LIMIT 1
      ) m ON true
      WHERE p.usuario_id = $1
        AND p.latitude IS NOT NULL
        AND p.longitude IS NOT NULL
      ORDER BY p.id
    `;
    params = [usuarioId];
  }

  const result = await pool.query(query, params);
  
  // Converter DECIMAL para número e filtrar apenas pluviômetros com coordenadas válidas
  return result.rows
    .filter(row => row.latitude != null && row.longitude != null)
    .map(row => ({
      pluviometro_id: row.pluviometro_id,
      pluviometro_nome: row.pluviometro_nome,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      medicao_id: row.medicao_id,
      data: row.data,
      chuva_mm: row.chuva_mm != null ? Number(row.chuva_mm) : 0,
      observacoes: row.observacoes,
    }));
}
