import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '..', '.env');

async function atualizarEnvIP() {
  try {
    // Ler arquivo .env atual
    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf-8');
    } else {
      console.log('⚠️  Arquivo .env não encontrado. Criando novo arquivo...\n');
      envContent = `# Banco de Dados
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=agropluvi
DB_PASSWORD=senha123
DB_PORT=5432

# JWT
JWT_SECRET=minha_chave_secreta_123456

# Porta da API
PORT=3000
`;
    }

    // Descobrir IP do container
    const { execSync } = await import('child_process');
    let containerIP = '172.17.0.2'; // IP padrão
    
    try {
      containerIP = execSync('docker inspect -f "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}" postgres-agropluvi', {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'ignore']
      }).trim();
      
      if (!containerIP || containerIP === '') {
        console.log('⚠️  Não foi possível descobrir o IP do container. Usando IP padrão.\n');
        containerIP = '172.17.0.2';
      }
    } catch (err) {
      console.log('⚠️  Container não encontrado ou erro ao descobrir IP. Usando IP padrão.\n');
    }

    // Atualizar DB_HOST
    if (envContent.includes('DB_HOST=')) {
      envContent = envContent.replace(/DB_HOST=.*/g, `DB_HOST=${containerIP}`);
      console.log(`✅ DB_HOST atualizado para: ${containerIP}\n`);
    } else {
      envContent += `\nDB_HOST=${containerIP}\n`;
      console.log(`✅ DB_HOST adicionado: ${containerIP}\n`);
    }

    // Salvar arquivo
    fs.writeFileSync(envPath, envContent, 'utf-8');
    
    console.log('✅ Arquivo .env atualizado com sucesso!\n');
    console.log('💡 Agora você pode testar a conexão:');
    console.log('   node scripts/testConnection.js\n');
    
  } catch (err) {
    console.error('❌ Erro ao atualizar .env:', err.message);
    console.error('\n💡 Atualize manualmente o arquivo .env:');
    console.error('   DB_HOST=172.17.0.2\n');
    process.exit(1);
  }
}

atualizarEnvIP();
