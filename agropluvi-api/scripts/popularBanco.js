import bcrypt from 'bcrypt';
import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Força o dotenv a buscar o arquivo na raiz do projeto (agropluvi-api/.env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const { Pool } = pkg;

// Configuração do pool de conexões (suporta Supabase e local)
let poolConfig;

if (process.env.DATABASE_URL) {
  // Usa connection string (recomendado para Supabase)
  poolConfig = {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
} else {
  // Usa variáveis individuais (fallback para configuração local)
  poolConfig = {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_DATABASE || 'agropluvi',
    password: String(process.env.DB_PASSWORD || 'senha123'),
    port: Number(process.env.DB_PORT) || 5432,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

const pool = new Pool(poolConfig);

// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

// Função para gerar valor de chuva variado e realista
function gerarChuvaRealista(dia, diaSemana) {
  const baseChuva = Math.random() * 15; // Base de 0-15mm
  
  // Adicionar variação por dia da semana (mais chuva em alguns dias)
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

// Função para gerar coordenadas próximas a uma base
function gerarCoordenada(base, variacao) {
  return Number((base + (Math.random() - 0.5) * variacao).toFixed(8));
}

// ==========================================
// FUNÇÕES DE POPULAÇÃO
// ==========================================

// Função para criar ou obter usuários
async function criarUsuarios() {
  try {
    console.log('\n👥 Criando usuários...');
    
    const usuarios = [
      {
        nome: 'Administrador',
        email: 'admin@agropluvi.com',
        senha: '123456',
        isAdmin: true
      },
      {
        nome: 'João Silva',
        email: 'joao.silva@agropluvi.com',
        senha: '123456'
      },
      {
        nome: 'Maria Santos',
        email: 'maria.santos@agropluvi.com',
        senha: '123456'
      },
      {
        nome: 'Pedro Oliveira',
        email: 'pedro.oliveira@agropluvi.com',
        senha: '123456'
      }
    ];

    const usuariosCriados = [];
    
    for (const usuario of usuarios) {
      // Verificar se usuário já existe
      const existente = await pool.query(
        'SELECT id, nome, email FROM usuarios WHERE email = $1',
        [usuario.email]
      );

      if (existente.rows.length > 0) {
        console.log(`  ✅ Usuário já existe: ${usuario.nome} (${usuario.email})`);
        usuariosCriados.push(existente.rows[0]);
        continue;
      }

      // Criar novo usuário
      const senhaHash = await bcrypt.hash(usuario.senha, 10);
      const insertResult = await pool.query(
        'INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3) RETURNING id, nome, email',
        [usuario.nome, usuario.email, senhaHash]
      );

      console.log(`  ✅ Usuário criado: ${usuario.nome} (${usuario.email})`);
      usuariosCriados.push(insertResult.rows[0]);
    }

    return usuariosCriados;
  } catch (error) {
    console.error('❌ Erro ao criar usuários:', error.message);
    throw error;
  }
}

// Função para criar pluviômetros
async function criarPluviometros(usuarios) {
  try {
    console.log('\n📊 Criando pluviômetros...');
    
    const pluviometrosConfig = [
      // Pluviômetros do primeiro usuário
      {
        usuarioIndex: 0,
        pluviometros: [
          { nome: 'Pluviômetro Principal', latitude: -23.550520, longitude: -46.633308, descricao: 'Sede da propriedade' },
          { nome: 'Pluviômetro Sul', latitude: -23.560520, longitude: -46.643308, descricao: 'Campo sul - área de cultivo' },
          { nome: 'Pluviômetro Norte', latitude: -23.540520, longitude: -46.623308, descricao: 'Campo norte - área de pastagem' },
        ]
      },
      // Pluviômetros do segundo usuário
      {
        usuarioIndex: 1,
        pluviometros: [
          { nome: 'Estação Central', latitude: -23.548000, longitude: -46.631000, descricao: 'Estação principal' },
          { nome: 'Setor A', latitude: -23.549000, longitude: -46.632000, descricao: 'Setor A de cultivo' },
        ]
      },
      // Pluviômetros do terceiro usuário
      {
        usuarioIndex: 2,
        pluviometros: [
          { nome: 'Posto 1', latitude: -23.552000, longitude: -46.634000, descricao: 'Posto de medição 1' },
        ]
      }
    ];

    const pluviometrosCriados = [];
    
    for (const config of pluviometrosConfig) {
      if (config.usuarioIndex >= usuarios.length) continue;
      
      const usuario = usuarios[config.usuarioIndex];
      
      // Verificar se o usuário já tem pluviômetros
      const existentes = await pool.query(
        'SELECT id, nome FROM pluviometros WHERE usuario_id = $1',
        [usuario.id]
      );

      if (existentes.rows.length > 0) {
        console.log(`  ✅ Usuário ${usuario.nome} já possui ${existentes.rows.length} pluviômetro(s)`);
        pluviometrosCriados.push(...existentes.rows);
        continue;
      }

      // Criar pluviômetros
      for (const pluv of config.pluviometros) {
        const insertResult = await pool.query(
          `INSERT INTO pluviometros (nome, latitude, longitude, descricao, usuario_id)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, nome, latitude, longitude`,
          [pluv.nome, pluv.latitude, pluv.longitude, pluv.descricao, usuario.id]
        );
        
        pluviometrosCriados.push({
          ...insertResult.rows[0],
          usuario_id: usuario.id
        });
        console.log(`  ✅ ${pluv.nome} criado para ${usuario.nome} (ID: ${insertResult.rows[0].id})`);
      }
    }

    return pluviometrosCriados;
  } catch (error) {
    console.error('❌ Erro ao criar pluviômetros:', error.message);
    throw error;
  }
}

// Função para criar talhões
async function criarTalhoes(usuarios) {
  try {
    console.log('\n🌾 Criando talhões...');
    
    const talhoesConfig = [
      // Talhões do primeiro usuário
      {
        usuarioIndex: 0,
        talhoes: [
          {
            nome: 'Talhão 1 - Soja',
            area_hectares: 25.5,
            latitude: -23.550520,
            longitude: -46.633308,
            descricao: 'Área de cultivo de soja - safra 2024'
          },
          {
            nome: 'Talhão 2 - Milho',
            area_hectares: 18.3,
            latitude: -23.560520,
            longitude: -46.643308,
            descricao: 'Área de cultivo de milho'
          },
          {
            nome: 'Talhão 3 - Pastagem',
            area_hectares: 42.7,
            latitude: -23.540520,
            longitude: -46.623308,
            descricao: 'Área de pastagem para gado'
          },
        ]
      },
      // Talhões do segundo usuário
      {
        usuarioIndex: 1,
        talhoes: [
          {
            nome: 'Campo A - Café',
            area_hectares: 15.2,
            latitude: -23.548000,
            longitude: -46.631000,
            descricao: 'Plantações de café'
          },
          {
            nome: 'Campo B - Cana',
            area_hectares: 30.8,
            latitude: -23.549000,
            longitude: -46.632000,
            descricao: 'Área de cana-de-açúcar'
          }
        ]
      },
      // Talhões do terceiro usuário
      {
        usuarioIndex: 2,
        talhoes: [
          {
            nome: 'Fazenda Norte',
            area_hectares: 55.0,
            latitude: -23.552000,
            longitude: -46.634000,
            descricao: 'Principal área de produção'
          }
        ]
      }
    ];

    const talhoesCriados = [];
    
    for (const config of talhoesConfig) {
      if (config.usuarioIndex >= usuarios.length) continue;
      
      const usuario = usuarios[config.usuarioIndex];
      
      // Verificar se o usuário já tem talhões
      const existentes = await pool.query(
        'SELECT id, nome FROM talhoes WHERE usuario_id = $1',
        [usuario.id]
      );

      if (existentes.rows.length > 0) {
        console.log(`  ✅ Usuário ${usuario.nome} já possui ${existentes.rows.length} talhão(ões)`);
        talhoesCriados.push(...existentes.rows);
        continue;
      }

      // Criar talhões
      for (const talhao of config.talhoes) {
        const insertResult = await pool.query(
          `INSERT INTO talhoes (nome, area_hectares, latitude, longitude, descricao, usuario_id)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id, nome, area_hectares`,
          [talhao.nome, talhao.area_hectares, talhao.latitude, talhao.longitude, talhao.descricao, usuario.id]
        );
        
        talhoesCriados.push(insertResult.rows[0]);
        console.log(`  ✅ ${talhao.nome} criado para ${usuario.nome} (${talhao.area_hectares} ha)`);
      }
    }

    return talhoesCriados;
  } catch (error) {
    console.error('❌ Erro ao criar talhões:', error.message);
    throw error;
  }
}

// Função para popular dados de chuva
async function popularMedicoes(pluviometros, diasRetroativos = 60) {
  try {
    console.log(`\n🌧️  Gerando dados de chuva para os últimos ${diasRetroativos} dias...`);

    const hoje = new Date();
    const dadosInseridos = [];
    let totalMedicoes = 0;
    let diasComAlerta = 0;
    let medicoesAtualizadas = 0;

    // Agrupar pluviômetros por usuário
    const pluviometrosPorUsuario = {};
    for (const pluv of pluviometros) {
      if (!pluviometrosPorUsuario[pluv.usuario_id]) {
        pluviometrosPorUsuario[pluv.usuario_id] = [];
      }
      pluviometrosPorUsuario[pluv.usuario_id].push(pluv);
    }

    // Gerar dados para cada usuário
    for (const [usuarioId, pluvs] of Object.entries(pluviometrosPorUsuario)) {
      console.log(`\n  👤 Processando ${pluvs.length} pluviômetro(s) para usuário ID ${usuarioId}...`);

      // Gerar dados para os últimos N dias
      for (let i = diasRetroativos - 1; i >= 0; i--) {
        const data = new Date(hoje);
        data.setDate(data.getDate() - i);
        const dataStr = data.toISOString().split('T')[0];
        const diaSemana = data.getDay();

        // Gerar base de chuva para o dia
        const baseChuva = gerarChuvaRealista(i, diaSemana);
        let chuvaMaximaDoDia = 0;

        // Gerar chuva para cada pluviômetro (com pequenas variações)
        for (const pluv of pluvs) {
          // Adicionar variação entre pluviômetros (±20%)
          const variacao = (Math.random() - 0.5) * 0.4; // -20% a +20%
          const chuvaFinal = Math.max(0, baseChuva * (1 + variacao));

          // Rastrear a chuva máxima do dia
          if (chuvaFinal > chuvaMaximaDoDia) {
            chuvaMaximaDoDia = chuvaFinal;
          }

          try {
            // Verificar se já existe medição para evitar duplicatas
            const existe = await pool.query(
              'SELECT id FROM medicoes WHERE pluviometro_id = $1 AND data = $2',
              [pluv.id, dataStr]
            );

            if (existe.rows.length > 0) {
              // Atualizar medição existente
              await pool.query(
                `UPDATE medicoes 
                 SET chuva_mm = $1, observacoes = $2, updated_at = NOW()
                 WHERE pluviometro_id = $3 AND data = $4`,
                [
                  chuvaFinal.toFixed(2),
                  chuvaFinal >= 50 ? '⚠️ Chuva intensa - possível alagamento' : null,
                  pluv.id,
                  dataStr
                ]
              );
              medicoesAtualizadas++;
            } else {
              // Inserir nova medição
              await pool.query(
                `INSERT INTO medicoes (pluviometro_id, data, chuva_mm, usuario_id, observacoes)
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                  pluv.id,
                  dataStr,
                  chuvaFinal.toFixed(2),
                  usuarioId,
                  chuvaFinal >= 50 ? '⚠️ Chuva intensa - possível alagamento' : null
                ]
              );
              totalMedicoes++;
            }

            if (chuvaFinal >= 50) {
              diasComAlerta++;
            }
          } catch (error) {
            console.error(`  ⚠️ Erro ao inserir medição para ${pluv.nome} em ${dataStr}:`, error.message);
          }
        }

        // Mostrar progresso a cada 10 dias
        if (i % 10 === 0 || i === 0) {
          console.log(`    📅 ${dataStr} - Chuva média: ${baseChuva.toFixed(1)}mm ${chuvaMaximaDoDia >= 50 ? '⚠️ ALERTA' : ''}`);
        }
      }
    }

    console.log(`\n✅ Total de ${totalMedicoes} novas medições inseridas`);
    if (medicoesAtualizadas > 0) {
      console.log(`📝 ${medicoesAtualizadas} medições existentes foram atualizadas`);
    }
    console.log(`⚠️ ${diasComAlerta} dia(s) com chuva >= 50mm (alertas)`);

    // Calcular estatísticas gerais
    const hojeStr = hoje.toISOString().split('T')[0];
    const stats = await pool.query(
      `SELECT 
        COUNT(DISTINCT usuario_id) as total_usuarios,
        COUNT(DISTINCT pluviometro_id) as total_pluviometros,
        COUNT(*) as total_medicoes,
        COALESCE(SUM(CASE WHEN data = $1 THEN chuva_mm ELSE 0 END), 0) as chuva_hoje,
        COALESCE(SUM(CASE WHEN data >= $1::date - INTERVAL '7 days' THEN chuva_mm ELSE 0 END), 0) as chuva_semana,
        COALESCE(SUM(CASE WHEN data >= DATE_TRUNC('month', $1::date) THEN chuva_mm ELSE 0 END), 0) as chuva_mes,
        COALESCE(AVG(chuva_mm), 0) as media_geral
       FROM medicoes`,
      [hojeStr]
    );

    const statsData = stats.rows[0];
    console.log('\n📈 Estatísticas gerais:');
    console.log(`  👥 Usuários com medições: ${statsData.total_usuarios}`);
    console.log(`  📊 Pluviômetros ativos: ${statsData.total_pluviometros}`);
    console.log(`  📝 Total de medições: ${statsData.total_medicoes}`);
    console.log(`  📍 Chuva hoje: ${Number(statsData.chuva_hoje).toFixed(1)}mm`);
    console.log(`  📍 Chuva semanal: ${Number(statsData.chuva_semana).toFixed(1)}mm`);
    console.log(`  📍 Chuva mensal: ${Number(statsData.chuva_mes).toFixed(1)}mm`);
    console.log(`  📊 Média geral: ${Number(statsData.media_geral).toFixed(1)}mm/dia`);

    return { totalMedicoes, diasComAlerta, medicoesAtualizadas };
  } catch (error) {
    console.error('❌ Erro ao popular dados de chuva:', error.message);
    throw error;
  }
}

// ==========================================
// FUNÇÃO PRINCIPAL
// ==========================================

async function main() {
  console.log('🚀 Iniciando população completa do banco de dados...\n');
  console.log('═══════════════════════════════════════════════════════');

  try {
    // Testar conexão
    await pool.query('SELECT 1');
    console.log('✅ Conectado ao banco de dados');
    console.log(`📍 Host: ${poolConfig.host || 'via DATABASE_URL'}`);

    // Criar usuários
    const usuarios = await criarUsuarios();

    // Criar pluviômetros
    const pluviometros = await criarPluviometros(usuarios);

    // Criar talhões
    const talhoes = await criarTalhoes(usuarios);

    // Popular medições
    // Pode passar o número de dias retroativos como argumento (padrão: 60 dias)
    const diasRetroativos = process.argv[2] ? parseInt(process.argv[2]) : 60;
    await popularMedicoes(pluviometros, diasRetroativos);

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('✅ Processo concluído com sucesso!');
    console.log('\n📊 Resumo:');
    console.log(`  👥 ${usuarios.length} usuário(s)`);
    console.log(`  📊 ${pluviometros.length} pluviômetro(s)`);
    console.log(`  🌾 ${talhoes.length} talhão(ões)`);
    console.log(`  🌧️  Dados de chuva para ${diasRetroativos} dias`);
    
    console.log('\n💡 Credenciais de acesso:');
    usuarios.forEach(usuario => {
      console.log(`  📧 ${usuario.email} / Senha: 123456`);
    });

    console.log('\n💡 Dicas:');
    console.log('   - Use o script com parâmetro para definir dias: node scripts/popularBanco.js 30');
    console.log('   - Acesse o dashboard para ver gráficos e estatísticas');
    console.log('   - Verifique os alertas quando a chuva diária >= 50mm');

  } catch (error) {
    console.error('\n❌ Erro durante execução:', error.message);
    if (error.stack) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  } finally {
    await pool.end();
    console.log('\n🔌 Conexão encerrada');
  }
}

// Executar
main().catch(console.error);
