# ⚡ Setup Rápido - AgroPluvi

> **💡 Para um guia completo e detalhado, consulte `GUIA_EXECUCAO.md`**

## 🚀 Início Rápido (5 minutos)

### 1. Instalar Dependências

```bash
# Frontend
npm install

# Backend
cd agropluvi-api
npm install
```

### 2. Configurar Banco de Dados

**Opção A: PostgreSQL Local**
```bash
# Criar banco (se não existir)
psql -U postgres
CREATE DATABASE agropluvi;
\q

# Executar migrations
cd agropluvi-api
psql -U postgres -d agropluvi -f migrations/001_create_pluviometros.sql
psql -U postgres -d agropluvi -f migrations/002_create_medicoes.sql
```

**Opção B: PostgreSQL no Docker** 🐳
```bash
# Criar e iniciar container
docker run --name postgres-agropluvi \
  -e POSTGRES_PASSWORD=senha123 \
  -e POSTGRES_DB=agropluvi \
  -p 5432:5432 \
  -d postgres:latest

# Executar migrations
cd agropluvi-api
docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/001_create_pluviometros.sql
docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/002_create_medicoes.sql
```

**💡 Para mais detalhes sobre Docker, consulte `DOCKER_SETUP.md`**

### 3. Configurar Variáveis de Ambiente

Crie `agropluvi-api/.env`:
```env
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=agropluvi
DB_PASSWORD=sua_senha_postgres
DB_PORT=5432
JWT_SECRET=sua_chave_secreta_aqui
PORT=3000
```

### 4. Configurar IP da API

**Edite 2 arquivos:**

1. `src/services/api.ts` (linha 4)
2. `src/context/AuthContext.tsx` (linha 20)

Substitua `10.0.0.106` pelo IP do seu computador.

**Descobrir IP:**
- Windows: `ipconfig` → IPv4
- Linux/Mac: `ifconfig` ou `ip addr`

### 5. Criar Usuário (Opcional)

```bash
cd agropluvi-api
node scripts/createUser.js
```

### 6. Iniciar

**Terminal 1 (Backend):**
```bash
cd agropluvi-api
npm run dev
```

**Terminal 2 (Frontend):**
```bash
npm start
```

### 7. Testar

1. Abra o app no celular/emulador (Expo Go ou emulador)
2. Faça login
3. Vá em **Configurações** → Cadastre um pluviômetro
4. Vá em **Histórico** → Registre uma medição
5. Veja o **Dashboard** com as estatísticas

---

## 📋 Checklist de Verificação

- [ ] Dependências instaladas
- [ ] Banco de dados criado
- [ ] Tabelas criadas (migrations)
- [ ] Arquivo `.env` configurado
- [ ] IP da API configurado
- [ ] Backend rodando (porta 3000)
- [ ] Frontend rodando
- [ ] Login funcionando
- [ ] Cadastro de pluviômetro funcionando
- [ ] Registro de medição funcionando
- [ ] Dashboard mostrando dados

---

## 🐛 Problemas Comuns

### "Erro de conexão"
- ✅ Verifique se o IP está correto
- ✅ Verifique se backend está rodando
- ✅ Verifique se está na mesma rede Wi-Fi
- ✅ Desative firewall temporariamente

### "Erro ao criar tabela"
- ✅ Verifique se o banco `agropluvi` existe
- ✅ Verifique permissões do usuário PostgreSQL
- ✅ Verifique se está na pasta correta ao executar migrations

### "Permissão de localização negada"
- ✅ Vá em Configurações do dispositivo
- ✅ Permita acesso à localização para o app

### "Erro ao conectar PostgreSQL"
- ✅ Verifique se PostgreSQL está rodando
- ✅ Verifique credenciais no `.env`
- ✅ Teste: `psql -U postgres -d agropluvi`

---

## 📞 Suporte

Consulte os arquivos:
- **`GUIA_EXECUCAO.md`** ⭐ - **Guia passo a passo completo e detalhado**
- **`DOCKER_SETUP.md`** 🐳 - **Guia específico para PostgreSQL no Docker**
- `README_IMPLEMENTACAO.md` - Guia completo de funcionalidades
- `RESUMO_FINAL.md` - Resumo das funcionalidades
- `ANALISE_CODIGO.md` - Análise técnica

---

**Pronto para usar! 🎉**
