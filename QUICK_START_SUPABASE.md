# ⚡ Quick Start - Supabase

## 🚀 Configuração Rápida (5 minutos)

### 1. Obter Connection String

1. Acesse [https://app.supabase.com](https://app.supabase.com)
2. Vá em **Settings > Database > Connection string > URI**
3. Copie a connection string (formato: `postgresql://postgres:[PASSWORD]@[PROJECT-REF].supabase.co:5432/postgres`)

### 2. Criar arquivo `.env`

Na pasta `agropluvi-api`, crie `.env`:

```env
DATABASE_URL=postgresql://postgres:SUA_SENHA@SEU_PROJECT_REF.supabase.co:5432/postgres
DB_SSL=true
JWT_SECRET=sua_chave_secreta_aqui
PORT=3000
```

### 3. Executar Migrations

No **SQL Editor** do Supabase, execute cada arquivo de `agropluvi-api/migrations/`:
- `001_create_pluviometros.sql`
- `002_create_medicoes.sql`
- `003_create_talhoes.sql`
- `004_add_updated_at_usuarios.sql`

### 4. Criar Usuário

```bash
cd agropluvi-api
node scripts/createUser.js
```

### 5. Testar

```bash
cd agropluvi-api
npm run dev
```

✅ Pronto! Seu backend está conectado ao Supabase!

---

📖 Para mais detalhes, consulte `MIGRACAO_SUPABASE.md`
