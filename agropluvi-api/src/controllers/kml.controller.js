import { gerarKML } from '../services/kml.service.js';

export async function exportarKML(req, res) {
  try {
    const { data_inicio, data_fim } = req.query;
    const usuarioId = req.user.id;

    const kml = await gerarKML(usuarioId, data_inicio, data_fim);

    if (!kml) {
      return res.status(404).json({ erro: 'Nenhuma medição encontrada no período especificado' });
    }

    const nomeArquivo = `mapa_chuva_${new Date().toISOString().split('T')[0]}.kml`;

    res.setHeader('Content-Type', 'application/vnd.google-earth.kml+xml');
    res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}"`);
    res.send(kml);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao gerar arquivo KML' });
  }
}
