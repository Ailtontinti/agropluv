# 📖 Guia Passo a Passo - Executar o Projeto AgroPluvi

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- ✅ Node.js (versão 16 ou superior)
- ✅ npm ou yarn
- ✅ PostgreSQL (versão 12 ou superior)
- ✅ Git (opcional, se for clonar o repositório)
- ✅ Expo CLI (instalado automaticamente com npm install)

---

## 🚀 Passo a Passo Completo

### **PASSO 1: Verificar Instalações**

Abra o terminal e verifique se está tudo instalado:

```bash
# Verificar Node.js
node --version

# Verificar npm
npm --version

# Verificar PostgreSQL
psql --version
```

Se algum comando não funcionar, instale o componente faltante.

---

### **PASSO 2: Configurar Banco de Dados PostgreSQL (Docker)**

#### 2.1. Verificar se o PostgreSQL está rodando no Docker

```bash
# Verificar containers Docker rodando
docker ps

# Ou verificar especificamente o PostgreSQL
docker ps | grep postgres
```

Se o PostgreSQL não estiver rodando, inicie-o:

```bash
# Exemplo: Iniciar PostgreSQL no Docker
docker run --name postgres-agropluvi \
  -e POSTGRES_PASSWORD=senha123 \
  -e POSTGRES_DB=agropluvi \
  -p 5432:5432 \
  -d postgres:latest

# Ou se já tiver um container criado
docker start postgres-agropluvi
```

**⚠️ IMPORTANTE:** Anote a senha que você configurou (no exemplo acima é `senha123`).

#### 2.2. Descobrir o IP do container PostgreSQL

Você tem duas opções:

**Opção A: Usar localhost (se a porta está mapeada)**
- Se você usou `-p 5432:5432`, use `localhost` ou `127.0.0.1`

**Opção B: Descobrir o IP do container**
```bash
# Descobrir IP do container
docker inspect postgres-agropluvi | grep IPAddress

# Ou de forma mais simples
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' postgres-agropluvi
```

#### 2.3. Criar o banco de dados

Conecte ao PostgreSQL no Docker:

```bash
# Se a porta está mapeada (recomendado)

# Ou se preferir conectar de fora do container
psql -h localhost -U postgres -p 5432
```

Dentro do psql, crie o banco (se não existir):

```sql
CREATE DATABASE agropluvi;
\q
```

#### 2.4. Verificar se a tabela `usuarios` existe

Se você já tinha o projeto rodando antes, a tabela `usuarios` já deve existir. Se não, crie-a:

```bash
# Conectar ao banco
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi
```

Execute no psql:

```sql
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
\q
```

#### 2.5. Executar as migrations

Execute os arquivos SQL de migration:

**Opção A: Copiar arquivos para o container e executar**

```bash
# Navegar até a pasta da API
cd agropluvi-api

# Copiar migrations para o container
docker cp migrations/001_create_pluviometros.sql postgres-agropluvi:/tmp/
docker cp migrations/002_create_medicoes.sql postgres-agropluvi:/tmp/

# Executar migrations dentro do container
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi -f /tmp/001_create_pluviometros.sql
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi -f /tmp/002_create_medicoes.sql
```

**Opção B: Executar de fora do container (se psql está instalado localmente)**

```bash
cd agropluvi-api

# Executar migration 1: Pluviômetros
psql -h localhost -U postgres -d agropluvi -f migrations/001_create_pluviometros.sql

# Executar migration 2: Medições
psql -h localhost -U postgres -d agropluvi -f migrations/002_create_medicoes.sql
```

**Opção C: Executar SQL diretamente via docker exec**

```bash
cd agropluvi-api

# Ler o conteúdo do arquivo e executar
docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/001_create_pluviometros.sql
docker exec -i postgres-agropluvi psql -U postgres -d agropluvi < migrations/002_create_medicoes.sql
```

**Resultado esperado:** Mensagens de sucesso ou "CREATE TABLE" sem erros.

---

### **PASSO 3: Configurar Variáveis de Ambiente (Backend)**

#### 3.1. Criar arquivo `.env` na pasta `agropluvi-api`

Crie o arquivo `agropluvi-api/.env` com o seguinte conteúdo:

**Para PostgreSQL no Docker (porta mapeada):**
```env
# Banco de Dados (Docker com porta mapeada)
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=agropluvi
DB_PASSWORD=senha123
DB_PORT=5432

# JWT
JWT_SECRET=seu_secret_jwt_aqui_mude_este_valor

# Porta da API
PORT=3000
```

**Para PostgreSQL no Docker (usando IP do container):**
```env
# Banco de Dados (Docker usando IP do container)
DB_USER=postgres
DB_HOST=172.17.0.2
DB_DATABASE=agropluvi
DB_PASSWORD=senha123
DB_PORT=5432

# JWT
JWT_SECRET=seu_secret_jwt_aqui_mude_este_valor

# Porta da API
PORT=3000
```

**⚠️ IMPORTANTE:**
- Substitua `senha123` pela senha que você configurou ao criar o container Docker
- Se usar `localhost`, certifique-se de que a porta está mapeada (`-p 5432:5432`)
- Se usar IP do container, descubra o IP com: ``
- Substitua `seu_secret_jwt_aqui_mude_este_valor` por uma string aleatória segura (ex: `minha_chave_secreta_123456`)

---

### **PASSO 4: Instalar Dependências**

#### 4.1. Instalar dependências do Frontend

Abra um terminal na raiz do projeto:

```bash
# Certifique-se de estar na pasta raiz (agropluvi)
npm install
```

Aguarde a instalação terminar (pode levar alguns minutos).

#### 4.2. Instalar dependências do Backend

Abra outro terminal:

```bash
# Navegar para a pasta da API
cd agropluvi-api

# Instalar dependências
npm install
```

---

### **PASSO 5: Descobrir o IP da Rede Local**

Você precisa descobrir o IP do seu computador na rede local para o app mobile conseguir acessar a API.

#### Windows:
```bash
ipconfig
```
Procure por "IPv4" e anote o número (ex: `192.168.1.100`)

#### Linux/Mac:
```bash
ifconfig
# ou
ip addr
```
Procure por "inet" e anote o número da interface ativa (ex: `192.168.1.100`)

**Anote este IP!** Você vai precisar dele no próximo passo.

---

### **PASSO 6: Configurar IP da API no Frontend**

#### 6.1. Editar `src/services/api.ts`

Abra o arquivo `src/services/api.ts` e encontre a linha 4:

```typescript
const API_BASE_URL = 'http://10.0.0.106:3000';
```

Substitua `10.0.0.106` pelo IP que você anotou no Passo 5.

**Exemplo:**
```typescript
const API_BASE_URL = 'http://192.168.1.100:3000';
```

#### 6.2. Editar `src/context/AuthContext.tsx`

Abra o arquivo `src/context/AuthContext.tsx` e encontre a linha 20:

```typescript
const res = await fetch('http://10.0.0.106:3000/auth/login', {
```

Substitua `10.0.0.106` pelo mesmo IP do Passo 6.1.

**Exemplo:**
```typescript
const res = await fetch('http://192.168.1.100:3000/auth/login', {
```

---

### **PASSO 7: Criar Usuário de Teste (Opcional)**

Se você ainda não tem um usuário cadastrado, pode criar um:

**Opção A: Via script (Recomendado)**

```bash
cd agropluvi-api
node scripts/createUser.js
```

Este script cria um usuário padrão com as seguintes credenciais:
- **Email:** `admin@agropluvi.com`
- **Senha:** `123456`

**⚠️ Se o script falhar:** Verifique se o arquivo `.env` está configurado corretamente com as credenciais do Docker.

**Opção B: Manualmente via Docker**

```bash
# Conectar ao PostgreSQL no Docker
docker exec -it postgres-agropluvi psql -U postgres -d agropluvi
```

```sql
-- A senha precisa ser criptografada com bcrypt
-- Use o script createUser.js para fazer isso corretamente
```

**Recomendação:** Use o script `createUser.js` que já faz a criptografia correta com bcrypt.

#### 7.1. Listar Usuários Cadastrados

Se você esqueceu suas credenciais de acesso, pode listar os usuários cadastrados:

```bash
cd agropluvi-api
node scripts/listUsers.js
```

Este comando mostrará todos os usuários cadastrados no banco de dados (nome e email), mas **não mostrará as senhas** por questões de segurança.

**💡 Dica:** Se você esqueceu a senha, você pode:
1. Listar os usuários para ver qual email você usou
2. Criar um novo usuário com o script `createUser.js` (se não houver problema em ter múltiplos usuários)
3. Ou resetar a senha manualmente no banco de dados (requer conhecimento de bcrypt)

---

### **PASSO 8: Iniciar o Backend (API)**

Abra um terminal e execute:

```bash
# Navegar para a pasta da API
cd agropluvi-api

# Iniciar o servidor
npm run dev```

**Resultado esperado:**
```
🚀 API rodando na porta 3000
🟢 Conectado ao PostgreSQL com sucesso!
```

**⚠️ Mantenha este terminal aberto!** O servidor precisa ficar rodando.

---

### **PASSO 9: Iniciar o Frontend (App Mobile)**

Abra **outro terminal** (deixe o backend rodando) e execute:
 Endereço IPv4. . . . . . . .  . . . . . . . : 192.168.18.4
```bash
# Certifique-se de estar na pasta raiz (agropluvi)
npm start
```

**Resultado esperado:**
- Uma janela do Expo será aberta no navegador
- Um QR code será exibido no terminal

---

### **PASSO 10: Executar no Dispositivo/Emulador**

Você tem 3 opções:

#### **Opção A: Expo Go (Celular Físico) - RECOMENDADO**

1. Instale o app **Expo Go** no seu celular:
   - [Android - Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

2. Certifique-se de que o celular está na **mesma rede Wi-Fi** do computador

3. Abra o Expo Go no celular

4. Escaneie o QR code que apareceu no terminal ou navegador

5. O app será carregado no seu celular

#### **Opção B: Emulador Android**

```bash
npm run android
```

**Requisitos:**
- Android Studio instalado
- Emulador Android configurado

#### **Opção C: Emulador iOS (apenas Mac)**

```bash
npm run ios
```

**Requisitos:**
- Xcode instalado
- Simulador iOS configurado

---

### **PASSO 11: Testar o Aplicativo**

#### 11.1. Fazer Login

1. Abra o app no dispositivo/emulador
2. Digite o email e senha do usuário criado
3. Toque em "Entrar"

**Se der erro de conexão:**
- Verifique se o IP está correto
- Verifique se o backend está rodando
- Verifique se estão na mesma rede Wi-Fi

#### 11.2. Cadastrar um Pluviômetro

1. Vá na aba **"Configurações"**
2. Toque em **"Novo"**
3. Preencha:
   - Nome: "Pluviômetro 1"
   - Toque em **"Usar Localização Atual"** (ou digite coordenadas manualmente)
   - Descrição (opcional)
4. Toque em **"Salvar"**

#### 11.3. Registrar uma Medição

1. Vá na aba **"Histórico"**
2. Toque em **"Nova"**
3. Preencha:
   - Selecione o pluviômetro
   - Escolha a data (ou deixe hoje)
   - Digite a quantidade de chuva (ex: 15.5)
   - Observações (opcional)
4. Toque em **"Salvar"**

#### 11.4. Ver Dashboard

1. Vá na aba **"Dashboard"**
2. Você verá:
   - Total semanal
   - Total mensal
   - Total da safra
   - Máxima de hoje
   - Gráficos de comparação

#### 11.5. Exportar KML (Opcional)

1. No Dashboard, toque em **"Exportar Mapa KML"**
2. O arquivo será gerado e você poderá compartilhar
3. Abra no Google Earth ou Google Maps

---

## 🔧 Solução de Problemas Comuns

### ❌ "Erro de conexão" no app

**Soluções:**
1. Verifique se o backend está rodando (terminal deve mostrar "API rodando")
2. Verifique se o IP está correto nos arquivos `api.ts` e `AuthContext.tsx`
3. Verifique se o celular e computador estão na mesma rede Wi-Fi
4. Tente desativar o firewall temporariamente

### ❌ "Erro ao conectar ao PostgreSQL"

**Soluções para Docker:**
1. Verifique se o container está rodando:
   ```bash
   docker ps | grep postgres
   ```

2. Se não estiver rodando, inicie:
   ```bash
   docker start postgres-agropluvi
   ```

3. Verifique as credenciais no arquivo `.env`:
   - `DB_HOST` deve ser `localhost` (se porta mapeada) ou IP do container
   - `DB_PASSWORD` deve ser a senha configurada no Docker
   - `DB_PORT` deve ser `5432` (ou a porta mapeada)

4. Teste a conexão manualmente:
   ```bash
   # Via Docker
   docker exec -it postgres-agropluvi psql -U postgres -d agropluvi
   
   # Ou de fora (se psql instalado)
   psql -h localhost -U postgres -d agropluvi
   ```

5. Verifique se a porta está mapeada:
   ```bash
   docker port postgres-agropluvi
   ```
   Deve mostrar algo como: `5432/tcp -> 0.0.0.0:5432`

### ❌ "Permissão de localização negada"

**Soluções:**
1. Vá em Configurações do dispositivo
2. Procure por "Permissões do App" ou "Localização"
3. Permita o acesso à localização para o Expo Go ou seu app

### ❌ "Tabela não existe" ao executar migrations

**Soluções:**
1. Verifique se o banco `agropluvi` foi criado:
   ```bash
   psql -U postgres -l
   ```

2. Verifique se está executando o comando na pasta correta:
   ```bash
   cd agropluvi-api
   psql -U postgres -d agropluvi -f migrations/001_create_pluviometros.sql
   ```

### ❌ "npm install" falha

                                                                                                                                                                                                                                                                                                                                                                                                                                                                           **Soluções:**
1. Limpe o cache:
   ```bash
   npm cache clean --force
   ```

2. Delete `node_modules` e `package-lock.json`:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. Verifique a versão do Node.js (deve ser 16+):
   ```bash
   node --version
   ```

### ❌ "Network request failed" ao fazer login no app compilado (APK instalado)

O app instalado precisa conseguir acessar o backend. Foram feitas duas alterações para corrigir:

1. **HTTP permitido no Android**  
   Em `app.json` foi adicionado `"usesCleartextTraffic": true` para o Android permitir conexão com servidor HTTP (ex.: `http://192.168.18.4:3000`). **É necessário gerar um novo build** após essa alteração.

2. **URL da API**  
   - **Mesma rede Wi‑Fi (desenvolvimento):** o app usa o IP em `src/config/api.ts` (ex.: `192.168.18.4`). Celular e PC devem estar na mesma Wi‑Fi; o backend deve estar rodando no PC; confira o IP com `ipconfig` (Windows) e atualize em `src/config/api.ts` se mudou.  
   - **Produção (backend em servidor):** em `app.json` > `expo.extra.apiUrl` coloque a URL do seu backend (ex.: `https://sua-api.com`), sem barra no final. Gere um novo build. Deixe `apiUrl` vazio para continuar usando o IP de desenvolvimento.

**Resumo:** Gere um novo APK após as alterações, mantenha celular e PC na mesma Wi‑Fi (ou use `apiUrl` com servidor) e confira se a API está rodando.

---

## 📱 Estrutura de Telas

Após o login, você terá acesso a 3 abas:

1. **Dashboard** - Estatísticas e visão geral
2. **Histórico** - Lista de medições e filtros
3. **Configurações** - Gerenciar pluviômetros

---

## ✅ Checklist Final

Antes de considerar tudo pronto, verifique:

- [ ] Backend rodando sem erros
- [ ] Frontend rodando sem erros
- [ ] App abrindo no dispositivo/emulador
- [ ] Login funcionando
- [ ] Cadastro de pluviômetro funcionando
- [ ] Registro de medição funcionando
- [ ] Dashboard mostrando dados
- [ ] Exportação KML funcionando

---

## 🎉 Pronto!

Se todos os passos foram concluídos com sucesso, seu aplicativo está funcionando!

**Dúvidas?** Consulte:
- `README_IMPLEMENTACAO.md` - Guia completo de funcionalidades
- `RESUMO_FINAL.md` - Resumo técnico
- `SETUP_RAPIDO.md` - Versão resumida

---

**Boa sorte com seu projeto! 🚀**
