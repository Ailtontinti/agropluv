# 🐳 Guia Rápido - PostgreSQL no Docker

## 📋 Comandos Essenciais para Docker

### 1. Criar e Iniciar Container PostgreSQL

```bash
# Criar e iniciar container PostgreSQL
docker run --name postgres-agropluvi \
  -e POSTGRES_PASSWORD=senha123 \
  -e POSTGRES_DB=agropluvi \
  -p 5432:5432 \
  -d postgres:latest
```

**Explicação:**
- `--name postgres-agropluvi` - Nome do container
- `-e POSTGRES_PASSWORD=senha123` - Senha do PostgreSQL (mude para sua senha)
- `-e POSTGRES_DB=agropluvi` - Cria o banco automaticamente
- `-p 5432:5432` - Mapeia porta do container para o host
- `-d` - Roda em background
- `postgres:latest` - Imagem do PostgreSQL

### 2. Verificar Status do Container

```bash
# Ver containers rodando
docker ps

# Ver todos os containers (incluindo parados)
docker ps -a

# Ver logs do container
docker logs postgres-agropluvi
```

### 3. Parar e Iniciar Container

```bash
# Parar container
docker stop postgres-agropluvi

# Iniciar container
docker start postgres-agropluvi

# Reiniciar container
docker restart postgres-agropluvi
```

### 4. Conectar ao PostgreSQL

```bash
# Conectar via docker exec (recomendado)
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi

# Ou se tiver psql instalado localmente
psql -h localhost -U postgres -d agropluvi
```

### 5. Executar Migrations

**Método 1: Copiar arquivos para o container**
```bash
cd agropluvi-api

# Copiar migrations
docker cp migrations/001_create_pluviometros.sql postgres-agropluvi:/tmp/
docker cp migrations/002_create_medicoes.sql postgres-agropluvi:/tmp/

# Executar
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi -f /tmp/001_create_pluviometros.sql
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi -f /tmp/002_create_medicoes.sql
```

**Método 2: Redirecionar arquivo**
```bash
cd agropluvi-api

docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/001_create_pluviometros.sql
docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/002_create_medicoes.sql
```

**Método 3: Se tiver psql localmente**
```bash
cd agropluvi-api

psql -h localhost -U postgres -d agropluvi -f migrations/001_create_pluviometros.sql
psql -h localhost -U postgres -d agropluvi -f migrations/002_create_medicoes.sql
```

### 6. Descobrir IP do Container

```bash
# IP do container
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' postgres-agropluvi

# Ou informações completas
docker inspect postgres-agropluvi | grep IPAddress
```

### 7. Configurar .env

Crie `agropluvi-api/.env`:

```env
# Para Docker com porta mapeada (recomendado)
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=agropluvi
DB_PASSWORD=senha123
DB_PORT=5432

# Para Docker usando IP do container
# DB_HOST=172.17.0.2  # Use o IP do container

JWT_SECRET=sua_chave_secreta_aqui
PORT=3000
```

### 8. Remover Container (se necessário)

```bash
# Parar e remover container
docker stop postgres-agropluvi
docker rm postgres-agropluvi

# Remover com volumes (⚠️ apaga dados)
docker stop postgres-agropluvi
docker rm -v postgres-agropluvi
```

## 🔧 Troubleshooting Docker

### Container não inicia

```bash
# Ver logs de erro
docker logs postgres-agropluvi

# Verificar se a porta está em uso
netstat -an | grep 5432
# ou
lsof -i :5432
```

### Erro de conexão

1. Verifique se o container está rodando:
   ```bash
   docker ps | grep postgres
   ```

2. Verifique se a porta está mapeada:
   ```bash
   docker port postgres-agropluvi
   ```

3. Teste a conexão:
   ```bash
   docker exec -it postgres-agropluvi psql -U postgres -c "SELECT version();"
   ```

### Resetar banco de dados

```bash
# Conectar ao PostgreSQL
docker exec -it postgres-agropluvi psql -U postgres

# Dentro do psql
DROP DATABASE agropluvi;
CREATE DATABASE agropluvi;
\q

# Executar migrations novamente
```

## 📝 Comandos Úteis

```bash
# Ver uso de recursos
docker stats postgres-agropluvi

# Backup do banco
docker exec postgres-agropluvi pg_dump -U postgres agropluvi > backup.sql

# Restaurar backup
docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < backup.sql

# Entrar no container (bash)
docker exec -it postgres-agropluvi bash

# Ver variáveis de ambiente do container
docker exec postgres-agropluvi env
```

## ✅ Checklist Docker

- [ ] Container criado e rodando
- [ ] Porta 5432 mapeada
- [ ] Banco `agropluvi` criado
- [ ] Migrations executadas
- [ ] Arquivo `.env` configurado
- [ ] Conexão testada
- [ ] Usuário criado (se necessário)

---

**Dica:** Use `localhost` no `.env` se a porta estiver mapeada. É mais simples! 🚀
