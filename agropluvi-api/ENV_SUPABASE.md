# 📝 Configuração do .env para Supabase

Crie um arquivo `.env` na pasta `agropluvi-api` com o seguinte conteúdo:

```env
# ============================================
# Configuração para Supabase (Recomendado)
# ============================================
# Obtenha a connection string no painel do Supabase:
# Settings > Database > Connection string > URI
DATABASE_URL=postgresql://postgres:QBKZPpdQaXyYnt8f@db.tyzkebfqzicdwykddcrk.supabase.co:5432/postgres
DB_SSL=true

# ============================================
# Configuração alternativa (variáveis individuais)
# ============================================
# Use apenas se não estiver usando DATABASE_URL
# DB_USER=postgres
# DB_HOST=db.[YOUR-PROJECT-REF].supabase.co
# DB_DATABASE=postgres
# DB_PASSWORD=[YOUR-PASSWORD]
# DB_PORT=5432
# DB_SSL=true

# ============================================
# Configurações da API
# ============================================
JWT_SECRET=sua_chave_secreta_aqui_mude_este_valor
PORT=3000

# ============================================
# Configuração do Supabase (Frontend)
# ============================================
# Chave pública do Supabase (para uso no frontend se necessário)
SUPABASE_URL=https://tyzkebfqzicdwykddcrk.supabase.co
SUPABASE_ANON_KEY=sb_publishable_s6cmyzDZi856G_d8YIbU3A_OU7VYy5M
```

## 🔑 Como obter as credenciais:

1. **DATABASE_URL**: 
   - Acesse o painel do Supabase
   - Vá em **Settings > Database**
   - Role até **Connection string**
   - Selecione a aba **URI**
   - Copie a string e substitua `[YOUR-PASSWORD]` pela senha do banco

2. **SUPABASE_URL**:
   - No mesmo painel, vá em **Settings > API**
   - Copie o **Project URL**

3. **SUPABASE_ANON_KEY**:
   - Já fornecida: `sb_publishable_s6cmyzDZi856G_d8YIbU3A_OU7VYy5M`
   - Ou copie do painel em **Settings > API > anon/public key**

## ⚠️ IMPORTANTE:

- **NUNCA** commite o arquivo `.env` no Git
- Mantenha suas credenciais seguras
- Use senhas fortes para o banco de dados
