import bcrypt from 'bcrypt';
import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Força o dotenv a buscar o arquivo na raiz do projeto (agropluvi-api/.env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const { Pool } = pkg;

// Usar a mesma configuração do db/index.js
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_DATABASE || 'agropluvi',
  password: String(process.env.DB_PASSWORD || 'senha123'),
  port: Number(process.env.DB_PORT) || 5432,
});

// Função para gerar valor de chuva variado e realista
function gerarChuvaRealista(dia, diaSemana) {
  // Padrão semanal: mais chuva em alguns dias
  const baseChuva = Math.random() * 15; // Base de 0-15mm
  
  // Adicionar variação por dia da semana (mais chuva nas quintas e sextas)
  let variacao = 0;
  if (diaSemana === 4) variacao = Math.random() * 25; // Quinta-feira
  if (diaSemana === 5) variacao = Math.random() * 30; // Sexta-feira
  if (diaSemana === 6 || diaSemana === 0) variacao = Math.random() * 10; // Fins de semana
  
  // Adicionar alguns dias de chuva intensa (>50mm) para testar alertas
  if (dia % 8 === 0) {
    return 45 + Math.random() * 20; // Entre 45-65mm (dias de alerta)
  }
  
  // Adicionar alguns dias sem chuva
  if (Math.random() < 0.2) {
    return 0;
  }
  
  // Variação normal
  const chuva = baseChuva + variacao + Math.random() * 10;
  return Math.max(0, Math.round(chuva * 10) / 10); // Arredondar para 1 decimal
}

// Função para obter ou criar usuário
async function obterOuCriarUsuario() {
  try {
    // Buscar usuário existente
    const result = await pool.query(
      'SELECT id, nome, email FROM usuarios WHERE email = $1',
      ['admin@agropluvi.com']
    );

    if (result.rows.length > 0) {
      console.log('✅ Usuário encontrado:', result.rows[0].email);
      return result.rows[0];
    }

    // Criar usuário se não existir
    console.log('📝 Criando novo usuário...');
    const senhaHash = await bcrypt.hash('123456', 10);
    const insertResult = await pool.query(
      'INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3) RETURNING id, nome, email',
      ['Administrador', 'admin@agropluvi.com', senhaHash]
    );

    console.log('✅ Usuário criado:', insertResult.rows[0].email);
    return insertResult.rows[0];
  } catch (error) {
    console.error('❌ Erro ao obter/criar usuário:', error.message);
    throw error;
  }
}

// Função para obter ou criar pluviômetros
async function obterOuCriarPluviometros(usuarioId) {
  try {
    // Buscar pluviômetros existentes
    const result = await pool.query(
      'SELECT id, nome FROM pluviometros WHERE usuario_id = $1',
      [usuarioId]
    );

    if (result.rows.length > 0) {
      console.log(`✅ ${result.rows.length} pluviômetro(s) encontrado(s)`);
      return result.rows;
    }

    // Criar 3 pluviômetros de exemplo
    console.log('📝 Criando pluviômetros...');
    const pluviometros = [
      { nome: 'Pluviômetro Principal', latitude: -23.550520, longitude: -46.633308, descricao: 'Sede da propriedade' },
      { nome: 'Pluviômetro Sul', latitude: -23.560520, longitude: -46.643308, descricao: 'Campo sul' },
      { nome: 'Pluviômetro Norte', latitude: -23.540520, longitude: -46.623308, descricao: 'Campo norte' },
    ];

    const pluviometrosCriados = [];
    for (const pluv of pluviometros) {
      const insertResult = await pool.query(
        `INSERT INTO pluviometros (nome, latitude, longitude, descricao, usuario_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, nome`,
        [pluv.nome, pluv.latitude, pluv.longitude, pluv.descricao, usuarioId]
      );
      pluviometrosCriados.push(insertResult.rows[0]);
      console.log(`  ✅ ${pluv.nome} criado (ID: ${insertResult.rows[0].id})`);
    }

    return pluviometrosCriados;
  } catch (error) {
    console.error('❌ Erro ao obter/criar pluviômetros:', error.message);
    throw error;
  }
}

// Função para popular dados de chuva
async function popularDadosChuva(usuarioId, pluviometros) {
  try {
    console.log('\n📊 Gerando dados de chuva para os últimos 30 dias...');

    const hoje = new Date();
    const dadosInseridos = [];
    let totalMedicoes = 0;
    let diasComAlerta = 0;

    // Gerar dados para os últimos 30 dias
    for (let i = 29; i >= 0; i--) {
      const data = new Date(hoje);
      data.setDate(data.getDate() - i);
      const dataStr = data.toISOString().split('T')[0];
      const diaSemana = data.getDay();

      // Gerar base de chuva para o dia (antes do loop de pluviômetros)
      const baseChuva = gerarChuvaRealista(i, diaSemana);
      let chuvaMaximaDoDia = 0;

      // Gerar chuva para cada pluviômetro (com pequenas variações)
      for (const pluv of pluviometros) {
        // Adicionar variação entre pluviômetros (±20%)
        const variacao = (Math.random() - 0.5) * 0.4; // -20% a +20%
        const chuvaFinal = Math.max(0, baseChuva * (1 + variacao));

        // Rastrear a chuva máxima do dia
        if (chuvaFinal > chuvaMaximaDoDia) {
          chuvaMaximaDoDia = chuvaFinal;
        }

        try {
          // Usar INSERT ... ON CONFLICT para evitar duplicatas
          await pool.query(
            `INSERT INTO medicoes (pluviometro_id, data, chuva_mm, usuario_id, observacoes)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (pluviometro_id, data) 
             DO UPDATE SET chuva_mm = $3, updated_at = NOW()`,
            [
              pluv.id,
              dataStr,
              chuvaFinal.toFixed(2),
              usuarioId,
              chuvaFinal >= 50 ? '⚠️ Chuva intensa - possível alagamento' : null
            ]
          );

          totalMedicoes++;
          if (chuvaFinal >= 50) {
            diasComAlerta++;
          }
        } catch (error) {
          console.error(`  ⚠️ Erro ao inserir medição para ${pluv.nome} em ${dataStr}:`, error.message);
        }
      }

      // Mostrar progresso a cada 5 dias
      if (i % 5 === 0 || i === 0) {
        console.log(`  📅 ${dataStr} - Chuva média: ${baseChuva.toFixed(1)}mm ${chuvaMaximaDoDia >= 50 ? '⚠️ ALERTA' : ''}`);
      }
    }

    console.log(`\n✅ Total de ${totalMedicoes} medições inseridas`);
    console.log(`⚠️ ${diasComAlerta} dia(s) com chuva >= 50mm (alertas)`);

    // Calcular estatísticas
    const hojeStr = hoje.toISOString().split('T')[0];
    const stats = await pool.query(
      `SELECT 
        COALESCE(SUM(CASE WHEN data = $1 THEN chuva_mm ELSE 0 END), 0) as chuva_hoje,
        COALESCE(SUM(CASE WHEN data >= $1::date - INTERVAL '7 days' THEN chuva_mm ELSE 0 END), 0) as chuva_semana,
        COALESCE(SUM(CASE WHEN data >= DATE_TRUNC('month', $1::date) THEN chuva_mm ELSE 0 END), 0) as chuva_mes
       FROM medicoes
       WHERE usuario_id = $2`,
      [hojeStr, usuarioId]
    );

    const statsData = stats.rows[0];
    console.log('\n📈 Estatísticas geradas:');
    console.log(`  📍 Chuva hoje: ${Number(statsData.chuva_hoje).toFixed(1)}mm`);
    console.log(`  📍 Chuva semanal: ${Number(statsData.chuva_semana).toFixed(1)}mm`);
    console.log(`  📍 Chuva mensal: ${Number(statsData.chuva_mes).toFixed(1)}mm`);

    return { totalMedicoes, diasComAlerta };
  } catch (error) {
    console.error('❌ Erro ao popular dados de chuva:', error.message);
    throw error;
  }
}

// Função principal
async function main() {
  console.log('🚀 Iniciando população de dados de chuva...\n');

  try {
    // Testar conexão
    await pool.query('SELECT 1');
    console.log('✅ Conectado ao banco de dados\n');

    // Obter ou criar usuário
    const usuario = await obterOuCriarUsuario();
    console.log('');

    // Obter ou criar pluviômetros
    const pluviometros = await obterOuCriarPluviometros(usuario.id);
    console.log('');

    // Popular dados de chuva
    await popularDadosChuva(usuario.id, pluviometros);

    console.log('\n✅ Processo concluído com sucesso!');
    console.log('\n💡 Dicas:');
    console.log('   - Acesse o dashboard para ver o gráfico de barras');
    console.log('   - Verifique os alertas quando a chuva diária >= 50mm');
    console.log('   - Os dados foram gerados para os últimos 30 dias');

  } catch (error) {
    console.error('\n❌ Erro durante execução:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Executar
main().catch(console.error);
