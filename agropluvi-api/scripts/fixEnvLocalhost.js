import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '..', '.env');

try {
  // Ler arquivo .env atual
  if (!fs.existsSync(envPath)) {
    console.error('❌ Arquivo .env não encontrado!');
    console.error('💡 Crie o arquivo .env na pasta agropluvi-api/');
    process.exit(1);
  }

  let envContent = fs.readFileSync(envPath, 'utf-8');

  // Atualizar DB_HOST para localhost
  if (envContent.includes('DB_HOST=')) {
    envContent = envContent.replace(/DB_HOST=.*/g, 'DB_HOST=localhost');
    console.log('✅ DB_HOST atualizado para: localhost\n');
  } else {
    envContent += '\nDB_HOST=localhost\n';
    console.log('✅ DB_HOST adicionado: localhost\n');
  }

  // Salvar arquivo
  fs.writeFileSync(envPath, envContent, 'utf-8');
  
  console.log('✅ Arquivo .env atualizado com sucesso!\n');
  console.log('💡 Agora você pode testar a conexão:');
  console.log('   node scripts/testConnection.js\n');
  
} catch (err) {
  console.error('❌ Erro ao atualizar .env:', err.message);
  console.error('\n💡 Atualize manualmente o arquivo .env:');
  console.error('   DB_HOST=localhost\n');
  process.exit(1);
}
