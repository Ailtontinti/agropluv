import * as mapaService from '../services/mapa.service.js';

export async function obterDados(req, res) {
  try {
    const { data } = req.query; // Data no formato YYYY-MM-DD ou null para última medição
    
    const dados = await mapaService.obterDadosMapa(req.user.id, data || null);
    res.json(dados);
  } catch (error) {
    console.error('Erro ao obter dados do mapa:', error);
    res.status(500).json({ erro: 'Erro ao obter dados do mapa' });
  }
}
