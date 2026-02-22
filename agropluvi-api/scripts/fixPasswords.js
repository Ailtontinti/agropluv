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

async function corrigirSenhas() {
  try {
    // Listar todos os usuários
    const usuarios = await pool.query(
      'SELECT id, nome, email, senha FROM usuarios ORDER BY id ASC'
    );

    if (usuarios.rows.length === 0) {
      console.log('⚠️  Nenhum usuário cadastrado no banco de dados.');
      console.log('\n💡 Para criar um usuário, execute:');
      console.log('   node scripts/createUser.js');
      process.exit(0);
    }

    console.log('\n📋 Usuários encontrados:\n');
    usuarios.rows.forEach((usuario, index) => {
      const senhaFormat = usuario.senha ? 
        (usuario.senha.startsWith('$2') ? '✅ Formato bcrypt válido' : '❌ Formato inválido') :
        '❌ Senha vazia';
      console.log(`${index + 1}. ${usuario.email} (${usuario.nome}) - ${senhaFormat}`);
    });

    console.log('\n⚠️  ATENÇÃO: Este script irá resetar TODAS as senhas para "123456"');
    console.log('   Se você quiser manter alguma senha, cancele e use o script resetPassword.js\n');

    // Verificar quais senhas precisam ser corrigidas
    const senhasInvalidas = usuarios.rows.filter(u => 
      !u.senha || !u.senha.startsWith('$2')
    );

    if (senhasInvalidas.length === 0) {
      console.log('✅ Todas as senhas estão no formato correto!');
      process.exit(0);
    }

    console.log(`\n🔧 Corrigindo ${senhasInvalidas.length} senha(s)...\n`);

    const novaSenha = '123456';
    const senhaHash = await bcrypt.hash(novaSenha, 10);

    // Atualizar todas as senhas inválidas
    for (const usuario of senhasInvalidas) {
      await pool.query(
        'UPDATE usuarios SET senha = $1 WHERE id = $2',
        [senhaHash, usuario.id]
      );
      console.log(`✅ Senha resetada para: ${usuario.email}`);
    }

    console.log(`\n✅ ${senhasInvalidas.length} senha(s) corrigida(s) com sucesso!`);
    console.log(`\n📋 Credenciais padrão:`);
    console.log(`   Senha: ${novaSenha}`);
    console.log(`\n💡 Use estas credenciais para fazer login no app.`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Erro ao corrigir senhas:', err.message);
    console.error('   Detalhes:', err);
    process.exit(1);
  }
}

corrigirSenhas();
