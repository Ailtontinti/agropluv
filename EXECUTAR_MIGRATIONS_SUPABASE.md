# 🗄️ Como Executar Migrations no Supabase

Este guia mostra como executar as migrations do projeto AgroPluvi no Supabase.

---

## 📋 Pré-requisitos

✅ Você já deve ter:
- Conta no Supabase e projeto criado
- Arquivo `.env` configurado com `DATABASE_URL`
- Acesso ao painel do Supabase

---

## 🚀 Método 1: SQL Editor do Supabase (Recomendado - Mais Fácil)

Este é o método mais simples e recomendado, especialmente para quem não tem `psql` instalado.

### Passo 1: Criar Tabela `usuarios` (se ainda não existe)

Antes de executar as migrations, você precisa ter a tabela `usuarios`. Execute no **SQL Editor** do Supabase:

```sql
-- Criar tabela de usuários (execute apenas se não existir)
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Passo 2: Abrir o SQL Editor

1. Acesse [https://app.supabase.com](https://app.supabase.com)
2. Selecione seu projeto
3. No menu lateral, clique em **SQL Editor**
4. Clique em **New query**

### Passo 3: Executar Migration 1 - Pluviômetros

Copie e cole o conteúdo do arquivo `agropluvi-api/migrations/001_create_pluviometros.sql` e execute:

```sql
-- Migration: Criar tabela de pluviômetros
-- Descrição: Armazena os pluviômetros cadastrados pelos usuários

CREATE TABLE IF NOT EXISTS pluviometros (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  descricao TEXT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_pluviometros_usuario ON pluviometros(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pluviometros_coordenadas ON pluviometros(latitude, longitude);

-- Comentários
COMMENT ON TABLE pluviometros IS 'Armazena os pluviômetros cadastrados pelos usuários';
COMMENT ON COLUMN pluviometros.latitude IS 'Latitude do pluviômetro (formato decimal)';
COMMENT ON COLUMN pluviometros.longitude IS 'Longitude do pluviômetro (formato decimal)';
COMMENT ON COLUMN pluviometros.descricao IS 'Descrição opcional do pluviômetro';
```

**Clique em "Run"** ou pressione `Ctrl+Enter` (Windows/Linux) ou `Cmd+Enter` (Mac).

### Passo 4: Executar Migration 2 - Medições

Copie e cole o conteúdo do arquivo `agropluvi-api/migrations/002_create_medicoes.sql` e execute:

```sql
-- Migration: Criar tabela de medições
-- Descrição: Armazena as medições de chuva por pluviômetro e data

CREATE TABLE IF NOT EXISTS medicoes (
  id SERIAL PRIMARY KEY,
  pluviometro_id INTEGER NOT NULL REFERENCES pluviometros(id) ON DELETE CASCADE,
  data DATE NOT NULL,
  chuva_mm DECIMAL(5, 2) NOT NULL CHECK (chuva_mm >= 0),
  observacoes TEXT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(pluviometro_id, data)
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_medicoes_pluviometro ON medicoes(pluviometro_id);
CREATE INDEX IF NOT EXISTS idx_medicoes_data ON medicoes(data);
CREATE INDEX IF NOT EXISTS idx_medicoes_usuario ON medicoes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_medicoes_data_range ON medicoes(data DESC);

-- Comentários
COMMENT ON TABLE medicoes IS 'Armazena as medições de chuva por pluviômetro e data';
COMMENT ON COLUMN medicoes.chuva_mm IS 'Quantidade de chuva em milímetros';
COMMENT ON COLUMN medicoes.data IS 'Data da medição (sem hora)';
COMMENT ON CONSTRAINT medicoes_pluviometro_id_data_key ON medicoes IS 'Garante uma única medição por pluviômetro por dia';
```

### Passo 5: Executar Migration 3 - Talhões

Copie e cole o conteúdo do arquivo `agropluvi-api/migrations/003_create_talhoes.sql` e execute:

```sql
-- Migration: Criar tabela de talhões
-- Descrição: Armazena os talhões (propriedades rurais) cadastrados pelos usuários

CREATE TABLE IF NOT EXISTS talhoes (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  area_hectares DECIMAL(10, 2),
  descricao TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_talhoes_usuario ON talhoes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_talhoes_coordenadas ON talhoes(latitude, longitude);

-- Comentários
COMMENT ON TABLE talhoes IS 'Armazena os talhões (propriedades rurais) cadastrados pelos produtores';
COMMENT ON COLUMN talhoes.area_hectares IS 'Área do talhão em hectares';
COMMENT ON COLUMN talhoes.latitude IS 'Latitude do talhão (formato decimal)';
COMMENT ON COLUMN talhoes.longitude IS 'Longitude do talhão (formato decimal)';
```

### Passo 6: Executar Migration 4 - Updated_at em Usuários

Copie e cole o conteúdo do arquivo `agropluvi-api/migrations/004_add_updated_at_usuarios.sql` e execute:

```sql
-- Migration: Adicionar coluna updated_at na tabela usuarios
-- Descrição: Adiciona a coluna updated_at para rastrear quando o perfil foi atualizado

-- Adicionar coluna updated_at se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'usuarios' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE usuarios ADD COLUMN updated_at TIMESTAMP DEFAULT NOW();
    RAISE NOTICE 'Coluna "updated_at" adicionada à tabela usuarios';
  ELSE
    RAISE NOTICE 'Coluna "updated_at" já existe na tabela usuarios';
  END IF;
END $$;

-- Comentário
COMMENT ON COLUMN usuarios.updated_at IS 'Data e hora da última atualização do perfil';
```

### Passo 7: Verificar Tabelas Criadas

Execute esta query para verificar se todas as tabelas foram criadas:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

Você deve ver:
- ✅ `usuarios`
- ✅ `pluviometros`
- ✅ `medicoes`
- ✅ `talhoes`

---

## 💻 Método 2: Via psql (Linha de Comando)

Se você tem `psql` instalado localmente, pode executar as migrations diretamente.

### Passo 1: Obter Connection String

No painel do Supabase:
- Vá em **Settings > Database > Connection string > URI**
- Copie a connection string (formato: `postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`)

### Passo 2: Executar Migrations

Abra o terminal e execute (substitua a connection string):

```bash
cd agropluvi-api

# Migration 1: Pluviômetros
psql "postgresql://postgres:SUA_SENHA@db.tyzkebfqzicdwykddcrk.supabase.co:5432/postgres" -f migrations/001_create_pluviometros.sql

# Migration 2: Medições
psql "postgresql://postgres:SUA_SENHA@db.tyzkebfqzicdwykddcrk.supabase.co:5432/postgres" -f migrations/002_create_medicoes.sql

# Migration 3: Talhões
psql "postgresql://postgres:SUA_SENHA@db.tyzkebfqzicdwykddcrk.supabase.co:5432/postgres" -f migrations/003_create_talhoes.sql

# Migration 4: Updated_at em Usuários
psql "postgresql://postgres:SUA_SENHA@db.tyzkebfqzicdwykddcrk.supabase.co:5432/postgres" -f migrations/004_add_updated_at_usuarios.sql
```

**Ou use a variável de ambiente:**

```bash
cd agropluvi-api

# Carregar .env (Linux/Mac)
export $(cat .env | grep DATABASE_URL | xargs)

# Windows PowerShell
$env:DATABASE_URL = (Get-Content .env | Select-String "DATABASE_URL").ToString().Split('=')[1]

# Executar migrations
psql "$DATABASE_URL" -f migrations/001_create_pluviometros.sql
psql "$DATABASE_URL" -f migrations/002_create_medicoes.sql
psql "$DATABASE_URL" -f migrations/003_create_talhoes.sql
psql "$DATABASE_URL" -f migrations/004_add_updated_at_usuarios.sql
```

---

## 🔍 Método 3: Verificar Estrutura das Tabelas

Após executar as migrations, você pode verificar a estrutura de cada tabela:

### Ver estrutura da tabela `pluviometros`:

```sql
\d pluviometros
```

Ou:

```sql
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'pluviometros'
ORDER BY ordinal_position;
```

### Ver estrutura da tabela `medicoes`:

```sql
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'medicoes'
ORDER BY ordinal_position;
```

### Ver estrutura da tabela `talhoes`:

```sql
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'talhoes'
ORDER BY ordinal_position;
```

---

## ✅ Verificação Final

Execute esta query para verificar tudo:

```sql
-- Listar todas as tabelas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Contar colunas em cada tabela
SELECT 
    table_name,
    COUNT(*) as num_columns
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('usuarios', 'pluviometros', 'medicoes', 'talhoes')
GROUP BY table_name
ORDER BY table_name;

-- Verificar índices criados
SELECT 
    tablename,
    indexname
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('usuarios', 'pluviometros', 'medicoes', 'talhoes')
ORDER BY tablename, indexname;
```

---

## 🔧 Troubleshooting

### Erro: "relation 'usuarios' does not exist"

**Solução:** Execute primeiro a criação da tabela `usuarios` (veja Passo 1 do Método 1).

### Erro: "relation already exists"

**Solução:** Isso significa que a tabela já existe. Você pode:
- Ignorar o erro (se a tabela já está correta)
- Ou dropar a tabela e recriar (⚠️ CUIDADO: isso apaga dados)

```sql
DROP TABLE IF EXISTS pluviometros CASCADE;
-- Depois execute a migration novamente
```

### Erro: "permission denied"

**Solução:** Certifique-se de estar usando a connection string correta com as credenciais do administrador.

### Erro: "SSL connection required"

**Solução:** No Supabase, todas as conexões externas precisam de SSL. Se estiver usando `psql`, adicione `?sslmode=require` à connection string:

```bash
psql "postgresql://postgres:SUA_SENHA@db.tyzkebfqzicdwykddcrk.supabase.co:5432/postgres?sslmode=require" -f migrations/001_create_pluviometros.sql
```

---

## 📝 Próximos Passos

Após executar todas as migrations:

1. ✅ Criar um usuário de teste:
   ```bash
   cd agropluvi-api
   node scripts/createUser.js
   ```

2. ✅ Testar a conexão:
   ```bash
   cd agropluvi-api
   node scripts/testConnection.js
   ```

3. ✅ Iniciar a API:
   ```bash
   cd agropluvi-api
   npm run dev
   ```

---

**🎉 Pronto! Suas migrations foram executadas com sucesso!**
