# 🔧 Solução: Erro ao Conectar ao Banco de Dados

## 📋 Passo 1: Testar a Conexão

Execute o script de diagnóstico:

```bash
cd agropluvi-api
node scripts/testConnection.js
```

Este script vai mostrar:
- ✅ Se a conexão está funcionando
- ❌ Qual é o erro específico
- 💡 Sugestões de solução

---

## 🔍 Problemas Comuns e Soluções

### ❌ Erro: `ECONNREFUSED` - Servidor não está acessível

**Causa:** PostgreSQL não está rodando ou não está acessível no endereço configurado.

**Soluções:**

#### Se estiver usando Docker:

1. **Verificar se o container está rodando:**
   ```bash
   docker ps | grep postgres
   ```

2. **Se não estiver rodando, iniciar:**
   ```bash
   docker start postgres-agropluvi
   ```

3. **Se o container não existir, criar:**
   ```bash
   docker run --name postgres-agropluvi \
     -e POSTGRES_PASSWORD=senha123 \
     -e POSTGRES_DB=agropluvi \
     -p 5432:5432 \
     -d postgres:latest
   ```

4. **Verificar se a porta está mapeada:**
   ```bash
   docker port postgres-agropluvi
   ```
   Deve mostrar: `5432/tcp -> 0.0.0.0:5432`

#### Se estiver usando PostgreSQL local:

1. **Windows:**
   - Abra "Serviços" (Win + R → `services.msc`)
   - Procure por "PostgreSQL"
   - Se estiver parado, clique em "Iniciar"

2. **Linux:**
   ```bash
   sudo systemctl status postgresql
   sudo systemctl start postgresql
   ```

3. **Mac:**
   ```bash
   brew services start postgresql
   ```

---

### ❌ Erro: `28P01` - Autenticação falhou

**Causa:** Usuário ou senha incorretos.

**Soluções:**

1. **Verificar o arquivo `.env`:**
   ```bash
   cd agropluvi-api
   cat .env
   # ou no Windows:
   type .env
   ```

2. **Verificar se as credenciais estão corretas:**
   - `DB_USER` deve ser `postgres` (ou o usuário que você configurou)
   - `DB_PASSWORD` deve ser a senha que você configurou ao criar o container/instalar PostgreSQL

3. **Se estiver usando Docker, verificar a senha do container:**
   ```bash
   docker inspect postgres-agropluvi | grep POSTGRES_PASSWORD
   ```

4. **Testar conexão manual:**
   ```bash
   # Docker
   docker exec -it postgres-agropluvi psql -U postgres
   
   # Local
   psql -h localhost -U postgres
   ```

---

### ❌ Erro: `3D000` - Banco de dados não existe

**Causa:** O banco de dados `agropluvi` não foi criado.

**Solução:**

1. **Conectar ao PostgreSQL:**
   ```bash
   # Docker
   docker exec -it postgres-agropluvi psql -U postgres
   
   # Local
   psql -U postgres
   ```

2. **Criar o banco:**
   ```sql
   CREATE DATABASE agropluvi;
   \q
   ```

3. **Verificar se foi criado:**
   ```sql
   \l
   ```

---

### ❌ Erro: `ENOTFOUND` - Host não encontrado

**Causa:** O `DB_HOST` no arquivo `.env` está incorreto.

**Soluções:**

1. **Se estiver usando Docker com porta mapeada:**
   ```env
   DB_HOST=localhost
   ```

2. **Se estiver usando Docker sem porta mapeada:**
   - Descobrir o IP do container:
     ```bash
     docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' postgres-agropluvi
     ```
   - Usar esse IP no `.env`:
     ```env
     DB_HOST=172.17.0.2  # Use o IP que apareceu
     ```

3. **Se estiver usando PostgreSQL local:**
   ```env
   DB_HOST=localhost
   ```

---

## 📝 Verificar/Criar Arquivo .env

Se o arquivo `.env` não existir, crie-o na pasta `agropluvi-api/`:

### Para Docker (porta mapeada - RECOMENDADO):
```env
# Banco de Dados
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=agropluvi
DB_PASSWORD=senha123
DB_PORT=5432

# JWT
JWT_SECRET=minha_chave_secreta_123456

# Porta da API
PORT=3000
```

### Para PostgreSQL Local:
```env
# Banco de Dados
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=agropluvi
DB_PASSWORD=sua_senha_postgres_aqui
DB_PORT=5432

# JWT
JWT_SECRET=minha_chave_secreta_123456

# Porta da API
PORT=3000
```

**⚠️ IMPORTANTE:**
- Substitua `senha123` pela senha real do seu PostgreSQL
- Substitua `minha_chave_secreta_123456` por uma string aleatória segura

---

## ✅ Checklist de Verificação

Execute este checklist na ordem:

- [ ] PostgreSQL está rodando? (`docker ps` ou verificar serviços)
- [ ] Arquivo `.env` existe na pasta `agropluvi-api/`?
- [ ] Variáveis no `.env` estão corretas?
- [ ] Banco de dados `agropluvi` existe?
- [ ] Porta 5432 está acessível?
- [ ] Credenciais (usuário/senha) estão corretas?

---

## 🧪 Testar Conexão Manualmente

### Via Docker:
```bash
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi -c "SELECT version();"
```

### Via psql local:
```bash
psql -h localhost -U postgres -d agropluvi -c "SELECT version();"
```

Se funcionar, o problema está na configuração do Node.js. Se não funcionar, o problema está no PostgreSQL.

---

## 📞 Ainda com Problemas?

1. Execute o script de diagnóstico:
   ```bash
   node scripts/testConnection.js
   ```

2. Copie a mensagem de erro completa

3. Verifique os logs do PostgreSQL:
   ```bash
   # Docker
   docker logs postgres-agropluvi
   
   # Local (Linux)
   sudo tail -f /var/log/postgresql/postgresql-*.log
   ```

4. Verifique se há firewall bloqueando:
   ```bash
   # Windows
   netsh advfirewall firewall show rule name=all | findstr 5432
   
   # Linux
   sudo ufw status
   ```

---

## 🎯 Próximos Passos Após Resolver

Depois que a conexão estiver funcionando:

1. **Adicionar coluna senha (se necessário):**
   ```bash
   node scripts/addSenhaColumn.js
   ```

2. **Criar/resetar usuários:**
   ```bash
   node scripts/fixPasswords.js
   ```

3. **Verificar usuários:**
   ```bash
   node scripts/showUsers.js
   ```
