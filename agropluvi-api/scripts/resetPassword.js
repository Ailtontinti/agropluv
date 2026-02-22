import bcrypt from 'bcrypt';
import pkg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import readline from 'readline';

// Força o dotenv a buscar o arquivo na raiz do projeto (agropluvi-api/.env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const { Pool } = pkg;

// Usar a mesma configuração do db/index.js
// Suporta tanto connection string (Supabase) quanto variáveis individuais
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

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function resetarSenha(emailParam = null, senhaParam = null) {
  try {
    // Listar usuários existentes
    const usuarios = await pool.query(
      'SELECT id, nome, email FROM usuarios ORDER BY id ASC'
    );

    if (usuarios.rows.length === 0) {
      console.log('⚠️  Nenhum usuário cadastrado no banco de dados.');
      console.log('\n💡 Para criar um usuário, execute:');
      console.log('   node scripts/createUser.js');
      rl.close();
      process.exit(0);
    }

    console.log('\n📋 Usuários cadastrados:\n');
    usuarios.rows.forEach((usuario, index) => {
      console.log(`${index + 1}. ${usuario.email} (${usuario.nome})`);
    });

    let email, novaSenha;

    // Se os parâmetros foram fornecidos via linha de comando, usar eles
    if (emailParam && senhaParam) {
      email = emailParam.trim();
      novaSenha = senhaParam;
    } else {
      // Modo interativo
      const emailInput = await question('\n📧 Digite o email do usuário para resetar a senha: ');
      email = emailInput.trim();

      if (!email) {
        console.log('❌ Email não pode ser vazio!');
        rl.close();
        process.exit(1);
      }

      novaSenha = await question('🔐 Digite a nova senha: ');
    }

    // Verificar se o usuário existe
    const usuario = usuarios.rows.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!usuario) {
      console.log(`❌ Usuário com email "${email}" não encontrado!`);
      rl.close();
      process.exit(1);
    }
    
    if (!novaSenha || novaSenha.length < 4) {
      console.log('❌ Senha deve ter pelo menos 4 caracteres!');
      rl.close();
      process.exit(1);
    }

    // Criptografar a nova senha
    const senhaHash = await bcrypt.hash(novaSenha, 10);

    // Atualizar no banco
    await pool.query(
      'UPDATE usuarios SET senha = $1 WHERE email = $2',
      [senhaHash, email]
    );

    console.log('\n✅ Senha resetada com sucesso!');
    console.log(`\n📋 Credenciais atualizadas:`);
    console.log(`   Email: ${email}`);
    console.log(`   Senha: ${novaSenha}`);
    console.log('\n💡 Use estas credenciais para fazer login no app.');

    rl.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Erro ao resetar senha:', err.message);
    rl.close();
    process.exit(1);
  }
}

// Permite usar argumentos da linha de comando: node resetPassword.js email senha
const emailParam = process.argv[2] || null;
const senhaParam = process.argv[3] || null;

resetarSenha(emailParam, senhaParam);
