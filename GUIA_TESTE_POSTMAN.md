# 🚀 Guia de Teste da API com Postman

Este guia mostra como testar todas as rotas da API AgroPluvi usando o Postman.

## 📋 Pré-requisitos

1. **Postman instalado** - [Download aqui](https://www.postman.com/downloads/)
2. **Servidor da API rodando** - `http://localhost:3000` (ou o IP configurado)
3. **Usuário cadastrado no banco de dados**

---

## 🔐 Passo 1: Fazer Login e Obter Token

### 1.1 Criar Nova Requisição

1. Abra o Postman
2. Clique em **"New"** → **"HTTP Request"**
3. Configure:
   - **Método**: `POST`
   - **URL**: `http://localhost:3000/auth/login`
   - **Headers**: 
     - `Content-Type: application/json`
   - **Body** (raw JSON):
     ```json
     {
       "email": "seu@email.com",
       "senha": "suasenha"
     }
     ```

### 1.2 Enviar Requisição

1. Clique em **"Send"**
2. Você receberá uma resposta como:
   ```json
   {
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "usuario": {
       "id": 1,
       "nome": "Seu Nome",
       "email": "seu@email.com"
     }
   }
   ```

### 1.3 Salvar o Token

**IMPORTANTE**: Copie o valor do `token` da resposta. Você precisará dele para todas as outras requisições!

---

## 🔑 Passo 2: Configurar Variável de Ambiente (Recomendado)

Para não precisar copiar o token manualmente em cada requisição:

1. No Postman, clique no ícone de **"Environments"** (⚙️) no canto superior direito
2. Clique em **"+"** para criar um novo ambiente
3. Nome: `AgroPluvi Local`
4. Adicione variáveis:
   - **Variable**: `base_url` → **Value**: `http://localhost:3000`
   - **Variable**: `token` → **Value**: (deixe vazio por enquanto)
5. Salve e selecione este ambiente no dropdown

### 2.1 Automatizar o Token (Opcional)

No script de teste da requisição de login, adicione:

**Tests Tab** (aba de testes):
```javascript
if (pm.response.code === 200) {
    const jsonData = pm.response.json();
    pm.environment.set("token", jsonData.token);
    console.log("Token salvo automaticamente!");
}
```

Agora, sempre que fizer login, o token será salvo automaticamente!

---

## 📡 Passo 3: Testar Rotas Protegidas

Todas as rotas abaixo **REQUEREM** o token de autenticação no header.

### 3.1 Configurar Header de Autenticação

Em cada requisição protegida, adicione:

**Headers**:
- **Key**: `Authorization`
- **Value**: `Bearer {{token}}` (ou `Bearer <seu_token_aqui>` se não usar variáveis)

---

## 🎯 Rotas Disponíveis

### 🔐 Autenticação

#### POST `/auth/login`
- **Descrição**: Faz login e retorna token
- **Autenticação**: ❌ Não requerida
- **Body**:
  ```json
  {
    "email": "seu@email.com",
    "senha": "suasenha"
  }
  ```

---

### 📊 Dashboard

#### GET `/dashboard`
- **Descrição**: Retorna dados do dashboard
- **Autenticação**: ✅ Requerida
- **Headers**: `Authorization: Bearer {{token}}`
- **Response**: Dados agregados de chuva

---

### 🌧️ Pluviômetros

#### GET `/pluviometros`
- **Descrição**: Lista todos os pluviômetros do usuário
- **Autenticação**: ✅ Requerida
- **Headers**: `Authorization: Bearer {{token}}`

#### GET `/pluviometros/:id`
- **Descrição**: Obtém um pluviômetro específico
- **Autenticação**: ✅ Requerida
- **Exemplo**: `GET /pluviometros/1`

#### POST `/pluviometros`
- **Descrição**: Cria um novo pluviômetro
- **Autenticação**: ✅ Requerida
- **Body**:
  ```json
  {
    "nome": "Pluviômetro 1",
    "latitude": -23.550520,
    "longitude": -46.633308,
    "descricao": "Descrição opcional"
  }
  ```

#### PUT `/pluviometros/:id`
- **Descrição**: Atualiza um pluviômetro
- **Autenticação**: ✅ Requerida
- **Exemplo**: `PUT /pluviometros/1`
- **Body**:
  ```json
  {
    "nome": "Pluviômetro Atualizado",
    "latitude": -23.550520,
    "longitude": -46.633308,
    "descricao": "Nova descrição"
  }
  ```

#### DELETE `/pluviometros/:id`
- **Descrição**: Deleta um pluviômetro
- **Autenticação**: ✅ Requerida
- **Exemplo**: `DELETE /pluviometros/1`

---

### 📈 Medições

#### GET `/medicoes`
- **Descrição**: Lista medições (com filtros opcionais)
- **Autenticação**: ✅ Requerida
- **Query Parameters** (opcionais):
  - `pluviometro_id`: ID do pluviômetro
  - `data_inicio`: Data início (YYYY-MM-DD)
  - `data_fim`: Data fim (YYYY-MM-DD)
- **Exemplo**: `GET /medicoes?pluviometro_id=1&data_inicio=2024-01-01&data_fim=2024-01-31`

#### GET `/medicoes/:id`
- **Descrição**: Obtém uma medição específica
- **Autenticação**: ✅ Requerida
- **Exemplo**: `GET /medicoes/1`

#### POST `/medicoes`
- **Descrição**: Cria uma nova medição
- **Autenticação**: ✅ Requerida
- **Body**:
  ```json
  {
    "pluviometro_id": 1,
    "data": "2024-01-15",
    "chuva_mm": 25.5,
    "observacoes": "Chuva forte durante a manhã"
  }
  ```

#### PUT `/medicoes/:id`
- **Descrição**: Atualiza uma medição
- **Autenticação**: ✅ Requerida
- **Exemplo**: `PUT /medicoes/1`
- **Body**:
  ```json
  {
    "chuva_mm": 30.0,
    "observacoes": "Medição atualizada"
  }
  ```

#### DELETE `/medicoes/:id`
- **Descrição**: Deleta uma medição
- **Autenticação**: ✅ Requerida
- **Exemplo**: `DELETE /medicoes/1`

---

### 🗺️ KML Export

#### GET `/kml/export`
- **Descrição**: Exporta dados em formato KML
- **Autenticação**: ✅ Requerida
- **Query Parameters** (opcionais):
  - `data_inicio`: Data início (YYYY-MM-DD)
  - `data_fim`: Data fim (YYYY-MM-DD)
- **Exemplo**: `GET /kml/export?data_inicio=2024-01-01&data_fim=2024-01-31`
- **Response**: Arquivo KML (application/vnd.google-earth.kml+xml)

---

## 🎨 Dicas de Uso

### 1. Usar Variáveis de Ambiente
Configure `base_url` e `token` para facilitar os testes.

### 2. Criar Collection
Organize todas as requisições em uma Collection do Postman para facilitar o acesso.

### 3. Scripts de Teste
Adicione scripts na aba "Tests" para validar automaticamente as respostas:

```javascript
// Verificar status 200
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Verificar estrutura da resposta
pm.test("Response has token", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('token');
});
```

### 4. Pre-request Scripts
Para rotas protegidas, adicione na aba "Pre-request Script":

```javascript
// Verificar se token existe
if (!pm.environment.get("token")) {
    throw new Error("Token não encontrado! Faça login primeiro.");
}
```

---

## 🐛 Troubleshooting

### Erro 401 (Unauthorized)
- ✅ Verifique se o token está no header `Authorization: Bearer <token>`
- ✅ Verifique se o token não expirou (tokens expiram em 1 dia)
- ✅ Faça login novamente para obter um novo token

### Erro 500 (Internal Server Error)
- ✅ Verifique se o servidor está rodando
- ✅ Verifique os logs do servidor
- ✅ Verifique se o banco de dados está acessível

### Erro de CORS
- ✅ O servidor já está configurado com CORS habilitado
- ✅ Se persistir, verifique a URL base

---

## 📦 Importar Collection do Postman

Veja o arquivo `AgroPluvi_API.postman_collection.json` para importar uma collection completa com todas as rotas pré-configuradas!

---

## ✅ Checklist de Testes

- [ ] Login funcionando
- [ ] Token sendo salvo
- [ ] Dashboard retornando dados
- [ ] Listar pluviômetros
- [ ] Criar pluviômetro
- [ ] Atualizar pluviômetro
- [ ] Deletar pluviômetro
- [ ] Listar medições
- [ ] Criar medição
- [ ] Atualizar medição
- [ ] Deletar medição
- [ ] Exportar KML

---

**Boa sorte com os testes! 🚀**
