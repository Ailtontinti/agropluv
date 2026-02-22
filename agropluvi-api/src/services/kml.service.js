import { pool } from '../db/index.js';

export async function gerarKML(usuarioId, dataInicio, dataFim) {
  // Buscar todas as medições no período com coordenadas dos pluviômetros
  const medicoes = await pool.query(
    `SELECT m.id, m.data, m.chuva_mm, m.observacoes,
            p.id as pluviometro_id, p.nome as pluviometro_nome,
            p.latitude, p.longitude
     FROM medicoes m
     INNER JOIN pluviometros p ON m.pluviometro_id = p.id
     WHERE p.usuario_id = $1
       AND ($2::date IS NULL OR m.data >= $2)
       AND ($3::date IS NULL OR m.data <= $3)
     ORDER BY m.data DESC, p.nome ASC`,
    [usuarioId, dataInicio || null, dataFim || null]
  );

  if (medicoes.rows.length === 0) {
    return null;
  }

  // Agrupar por data para criar placemarks por dia
  const medicoesPorData = {};
  medicoes.rows.forEach(med => {
    const dataKey = med.data.toISOString().split('T')[0];
    if (!medicoesPorData[dataKey]) {
      medicoesPorData[dataKey] = [];
    }
    medicoesPorData[dataKey].push(med);
  });

  // Gerar KML
  let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Mapa de Chuva - AgroPluvi</name>
    <description>Dados pluviométricos gerados pelo AgroPluvi</description>
`;

  // Criar um folder para cada data
  Object.keys(medicoesPorData).sort().reverse().forEach(data => {
    const medicoesDoDia = medicoesPorData[data];
    const dataFormatada = new Date(data).toLocaleDateString('pt-BR');
    const totalChuva = medicoesDoDia.reduce((sum, m) => sum + parseFloat(m.chuva_mm), 0);
    const mediaChuva = totalChuva / medicoesDoDia.length;

    kml += `    <Folder>
      <name>${dataFormatada} - Média: ${mediaChuva.toFixed(2)}mm</name>
      <description>Total de ${medicoesDoDia.length} medições</description>
`;

    medicoesDoDia.forEach(med => {
      const cor = obterCorPorChuva(parseFloat(med.chuva_mm));
      
      kml += `      <Placemark>
        <name>${med.pluviometro_nome} - ${med.chuva_mm}mm</name>
        <description>
          <![CDATA[
            <b>Pluviômetro:</b> ${med.pluviometro_nome}<br/>
            <b>Data:</b> ${dataFormatada}<br/>
            <b>Chuva:</b> ${med.chuva_mm}mm<br/>
            ${med.observacoes ? `<b>Observações:</b> ${med.observacoes}<br/>` : ''}
          ]]>
        </description>
        <styleUrl>#${cor}</styleUrl>
        <Point>
          <coordinates>${med.longitude},${med.latitude},0</coordinates>
        </Point>
      </Placemark>
`;
    });

    kml += `    </Folder>
`;
  });

  // Estilos de cores baseados na quantidade de chuva
  kml += `    <Style id="semChuva">
      <IconStyle>
        <color>ff0000ff</color>
        <scale>1.2</scale>
        <Icon>
          <href>http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href>
        </Icon>
      </IconStyle>
    </Style>
    <Style id="poucaChuva">
      <IconStyle>
        <color>ff00ffff</color>
        <scale>1.2</scale>
        <Icon>
          <href>http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href>
        </Icon>
      </IconStyle>
    </Style>
    <Style id="chuvaModerada">
      <IconStyle>
        <color>ff00ff00</color>
        <scale>1.2</scale>
        <Icon>
          <href>http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href>
        </Icon>
      </IconStyle>
    </Style>
    <Style id="muitaChuva">
      <IconStyle>
        <color>ffff0000</color>
        <scale>1.2</scale>
        <Icon>
          <href>http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href>
        </Icon>
      </IconStyle>
    </Style>
`;

  kml += `  </Document>
</kml>`;

  return kml;
}

function obterCorPorChuva(chuvaMm) {
  if (chuvaMm === 0) return 'semChuva';
  if (chuvaMm < 5) return 'poucaChuva';
  if (chuvaMm < 20) return 'chuvaModerada';
  return 'muitaChuva';
}
