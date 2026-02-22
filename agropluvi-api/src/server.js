import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Carrega .env ANTES de qualquer import que use process.env (imports são hoisted em ESM)
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

// Import dinâmico para garantir que dotenv já foi carregado antes do app/db
const { default: app } = await import('./app.js');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 API rodando na porta ${PORT}`);
});