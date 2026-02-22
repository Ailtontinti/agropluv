# 🚀 Guia de Migração: Docker → Supabase

Este guia explica como migrar o projeto AgroPluvi de PostgreSQL no Docker para Supabase.

---

## 📋 Pré-requisitos

1. Conta no Supabase ([https://supabase.com](https://supabase.com))
2. Projeto criado no Supabase
3. Chave pública do Supabase (já fornecida: `sb_publishable_krXp7SpAT7T83gYv3H59EA_Ug_-l9He`)

---

## 🔑 Passo 1: Obter Credenciais do Supabase

### 1.1. Acessar o Painel do Supabase

1. Acesse [https://app.supabase.com](https://app.supabase.com)
2. Faça login na sua conta
3. Selecione seu projeto (ou crie um novo)

### 1.2. Obter a Connection String do Banco

1. No painel do Supabase, vá em **Settings** (Configurações)
2. Clique em **Database**
3. Role até a seção **Connection string**
4. Selecione a aba **URI**
5. Copie a connection string (formato: `postgresql://postgres:[YOUR-PASSWORD]@db.tyzkebfqzicdwykddcrk.supabase.co:5432/postgres`)

**⚠️ IMPORTANTE:** Substitua `[PASSWORD]` pela senha do seu banco de dados. Se você não souber a senha:
- Vá em **Settings > Database > Database password**
- Se não tiver uma senha definida, você pode resetá-la

### 1.3. Obter URL e Chave Pública

1. No mesmo painel (**Settings > API**)
2. Anote:
   - **Project URL**: `https://[YOUR-PROJECT-REF].supabase.co`
   - **anon/public key**: Sua chave pública (já fornecida: `sb_publishable_krXp7SpAT7T83gYv3H59EA_Ug_-l9He`)

---

## 📝 Passo 2: Configurar o Backend

### 2.1. Criar arquivo `.env`

Na pasta `agropluvi-api`, crie o arquivo `.env`:

```env
# Connection string do Supabase
DATABASE_URL=postgresql://postgres:SUA_SENHA_AQUI@SEU_PROJECT_REF.supabase.co:5432/postgres
DB_SSL=true

# JWT
JWT_SECRET=sua_chave_secreta_aqui_mude_este_valor

# Porta da API
PORT=3000

# Supabase (opcional, para uso futuro)
SUPABASE_URL=https://SEU_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=sb_publishable_krXp7SpAT7T83gYv3H59EA_Ug_-l9He
```

**Substitua:**
- `SUA_SENHA_AQUI` pela senha do banco de dados do Supabase
- `SEU_PROJECT_REF` pelo ID do seu projeto no Supabase (ex: `abcdefghijklmnop`)

### 2.2. Verificar Conexão

Teste a conexão com o banco:

```bash
cd agropluvi-api
node scripts/testConnection.js
```

Se tudo estiver correto, você verá: `🟢 Conectado ao PostgreSQL com sucesso!`

---

## 🗄️ Passo 3: Executar Migrations no Supabase

### 3.1. Via SQL Editor do Supabase (Recomendado)

1. No painel do Supabase, vá em **SQL Editor**
2. Clique em **New query**
3. Execute cada migration uma por vez:

**Migration 1: Pluviômetros**
```sql
-- Cole o conteúdo de agropluvi-api/migrations/001_create_pluviometros.sql
```

**Migration 2: Medições**
```sql
-- Cole o conteúdo de agropluvi-api/migrations/002_create_medicoes.sql
```

**Migration 3: Talhões**
```sql
-- Cole o conteúdo de agropluvi-api/migrations/003_create_talhoes.sql
```

**Migration 4: Updated_at em Usuários**
```sql
-- Cole o conteúdo de agropluvi-api/migrations/004_add_updated_at_usuarios.sql
```

### 3.2. Via psql (Alternativa)

Se você tiver `psql` instalado localmente:

```bash
cd agropluvi-api

# Execute cada migration
psql "postgresql://postgres:SUA_SENHA@SEU_PROJECT_REF.supabase.co:5432/postgres" -f migrations/001_create_pluviometros.sql
psql "postgresql://postgres:SUA_SENHA@SEU_PROJECT_REF.supabase.co:5432/postgres" -f migrations/002_create_medicoes.sql
psql "postgresql://postgres:SUA_SENHA@SEU_PROJECT_REF.supabase.co:5432/postgres" -f migrations/003_create_talhoes.sql
psql "postgresql://postgres:SUA_SENHA@SEU_PROJECT_REF.supabase.co:5432/postgres" -f migrations/004_add_updated_at_usuarios.sql
```

### 3.3. Verificar Tabelas Criadas

No SQL Editor do Supabase, execute:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Você deve ver:
- `usuarios`
- `pluviometros`
- `medicoes`
- `talhoes`

---

## 👤 Passo 4: Criar Usuário de Teste

Execute o script para criar um usuário:

```bash
cd agropluvi-api
node scripts/createUser.js
```

Isso criará um usuário padrão:
- **Email:** `admin@agropluvi.com`
- **Senha:** `123456`

---

## ✅ Passo 5: Testar a API

Inicie o servidor:

```bash
cd agropluvi-api
npm run dev
```

Você deve ver:
```
🚀 API rodando na porta 3000
🟢 Conectado ao PostgreSQL com sucesso!
```

Teste fazendo uma requisição:

```bash
# Teste de login (ajuste o IP conforme necessário)
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@agropluvi.com","senha":"123456"}'
```

---

## 🔄 Passo 6: Migrar Dados (Opcional)

Se você já tinha dados no Docker e quer migrá-los:

### 6.1. Exportar Dados do Docker

```bash
# Exportar dados do Docker
docker exec postgres-agropluvi pg_dump -U postgres agropluvi > backup.sql
```

### 6.2. Importar no Supabase

```bash
# Importar no Supabase (ajuste a connection string)
psql "postgresql://postgres:SUA_SENHA@SEU_PROJECT_REF.supabase.co:5432/postgres" < backup.sql
```

**⚠️ ATENÇÃO:** Certifique-se de que as tabelas já foram criadas antes de importar os dados.

---

## 🎯 Vantagens do Supabase

✅ **Sem necessidade de Docker** - Banco gerenciado na nuvem  
✅ **Backup automático** - Supabase faz backups automáticos  
✅ **Escalabilidade** - Cresce conforme sua necessidade  
✅ **Interface web** - Gerencie seu banco pelo painel  
✅ **SSL por padrão** - Conexões seguras  
✅ **API REST automática** - Supabase gera APIs REST automaticamente (opcional)  

---

## 🔧 Troubleshooting

### Erro: "SSL connection required"

**Solução:** Certifique-se de que `DB_SSL=true` está no `.env`

### Erro: "password authentication failed"

**Solução:** Verifique se a senha no `DATABASE_URL` está correta. Você pode resetá-la no painel do Supabase.

### Erro: "connection refused"

**Solução:** 
1. Verifique se o `DATABASE_URL` está correto
2. Verifique se o projeto do Supabase está ativo (não pausado)
3. Verifique se não há restrições de IP no Supabase (Settings > Database > Connection pooling)

### Tabelas não aparecem

**Solução:**
1. Verifique se executou todas as migrations
2. No SQL Editor, execute: `\dt` para listar tabelas
3. Certifique-se de estar usando o schema `public`

---

## 📚 Próximos Passos

Após a migração, você pode:

1. **Usar o Supabase Auth** (opcional) - Substituir autenticação customizada pela do Supabase
2. **Usar Storage do Supabase** - Para armazenar arquivos (ex: imagens de pluviômetros)
3. **Usar Realtime do Supabase** - Para atualizações em tempo real
4. **Usar Edge Functions** - Para lógica serverless

---

## ✅ Checklist de Migração

- [ ] Conta no Supabase criada
- [ ] Projeto no Supabase criado
- [ ] Connection string obtida
- [ ] Arquivo `.env` configurado
- [ ] Conexão testada com sucesso
- [ ] Migrations executadas
- [ ] Tabelas verificadas
- [ ] Usuário de teste criado
- [ ] API testada e funcionando
- [ ] Dados migrados (se aplicável)

---

**🎉 Pronto! Seu projeto agora está usando Supabase!**

Para mais informações, consulte a [documentação do Supabase](https://supabase.com/docs).
