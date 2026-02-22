import { pool } from '../db/index.js';

export async function obterDashboard(usuarioId) {
  if (!usuarioId) {
    throw new Error('Usuário ID é obrigatório');
  }

  try {
    // Data de hoje
    const hoje = new Date().toISOString().split('T')[0];
    
    // Chuva média por dia (últimos 30 dias)
    const chuvaMediaPorDia = await pool.query(
    `SELECT m.data, AVG(m.chuva_mm) as media_chuva, COUNT(DISTINCT m.pluviometro_id) as qtd_pluviometros
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1
       AND m.data >= CURRENT_DATE - INTERVAL '30 days'
     GROUP BY m.data
     ORDER BY m.data DESC
     LIMIT 30`,
      [usuarioId]
    );

    // Máxima entre pluviômetros (hoje)
    const maximaHoje = await pool.query(
    `SELECT MAX(m.chuva_mm) as maxima, p.nome as pluviometro_nome
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1 AND m.data = $2
     GROUP BY p.id, p.nome
     ORDER BY MAX(m.chuva_mm) DESC
     LIMIT 1`,
      [usuarioId, hoje]
    );

    // Total semanal
    const totalSemanal = await pool.query(
    `SELECT COALESCE(SUM(m.chuva_mm), 0) as total
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1
       AND m.data >= CURRENT_DATE - INTERVAL '7 days'`,
      [usuarioId]
    );

    // Total mensal
    const totalMensal = await pool.query(
    `SELECT COALESCE(SUM(m.chuva_mm), 0) as total
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1
       AND m.data >= DATE_TRUNC('month', CURRENT_DATE)`,
      [usuarioId]
    );

    // Chuva diária (hoje)
    const chuvaDiaria = await pool.query(
      `SELECT COALESCE(SUM(m.chuva_mm), 0) as total
       FROM medicoes m
       INNER JOIN pluviometros p ON m.pluviometro_id = p.id
       WHERE p.usuario_id = $1 AND m.data = $2`,
      [usuarioId, hoje]
    );

    // Total da safra (ano atual)
    const totalSafra = await pool.query(
    `SELECT COALESCE(SUM(m.chuva_mm), 0) as total
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1
       AND EXTRACT(YEAR FROM m.data) = EXTRACT(YEAR FROM CURRENT_DATE)`,
      [usuarioId]
    );

    // Chuva por dia da semana atual (últimos 7 dias)
    const chuva7dias = await pool.query(
    `SELECT m.data, AVG(m.chuva_mm) as media_chuva
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1
       AND m.data >= CURRENT_DATE - INTERVAL '7 days'
     GROUP BY m.data
     ORDER BY m.data ASC`,
      [usuarioId]
    );

    // Chuva por dia da semana anterior
    const chuva7diasAnterior = await pool.query(
    `SELECT m.data, AVG(m.chuva_mm) as media_chuva
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1
       AND m.data >= CURRENT_DATE - INTERVAL '14 days'
       AND m.data < CURRENT_DATE - INTERVAL '7 days'
     GROUP BY m.data
     ORDER BY m.data ASC`,
      [usuarioId]
    );

    // Quantidade de pluviômetros cadastrados
    const qtdPluviometros = await pool.query(
      `SELECT COUNT(*) as total FROM pluviometros WHERE usuario_id = $1`,
      [usuarioId]
    );

    // Função auxiliar para converter valores numéricos
    const toNumber = (value) => {
      if (value === null || value === undefined) return 0;
      const num = typeof value === 'string' ? parseFloat(value) : Number(value);
      return isNaN(num) ? 0 : num;
    };

    // Debug: verificar resultados das consultas
    console.log('Dashboard - Total Semanal:', totalSemanal.rows[0]);
    console.log('Dashboard - Total Mensal:', totalMensal.rows[0]);
    console.log('Dashboard - Total Safra:', totalSafra.rows[0]);
    console.log('Dashboard - Qtd Pluviometros:', qtdPluviometros.rows[0]);

    const resultado = {
      chuvaMediaPorDia: chuvaMediaPorDia.rows.map(r => ({
        data: r.data,
        media: toNumber(r.media_chuva),
        qtdPluviometros: parseInt(r.qtd_pluviometros || 0)
      })),
      maximaHoje: {
        valor: toNumber(maximaHoje.rows[0]?.maxima),
        pluviometro: maximaHoje.rows[0]?.pluviometro_nome || null
      },
      chuvaDiaria: toNumber(chuvaDiaria.rows[0]?.total),
      totalSemanal: toNumber(totalSemanal.rows[0]?.total),
      totalMensal: toNumber(totalMensal.rows[0]?.total),
      totalSafra: toNumber(totalSafra.rows[0]?.total),
      chuva7dias: chuva7dias.rows.map(r => toNumber(r.media_chuva)),
      chuva7diasAnterior: chuva7diasAnterior.rows.map(r => toNumber(r.media_chuva)),
      qtdPluviometros: parseInt(qtdPluviometros.rows[0]?.total || 0)
    };

    console.log('Dashboard - Resultado final:', JSON.stringify(resultado, null, 2));
    return resultado;
  } catch (error) {
    console.error('Erro ao obter dashboard do banco de dados:', error);
    
    // Se for erro de conexão com o banco
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Erro de conexão com o banco de dados. Verifique se o servidor está rodando.');
    }
    
    // Se for erro de SQL
    if (error.code && error.code.startsWith('42')) {
      throw new Error(`Erro na consulta SQL: ${error.message}`);
    }
    
    // Outros erros
    throw new Error(`Erro ao processar dados do dashboard: ${error.message}`);
  }
}