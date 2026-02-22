# Análise do Código - Aplicativo AgroPluvi

## 📋 Resumo Executivo

O aplicativo **AgroPluvi** é um sistema para lançamento de dados pluviométricos para produtores rurais. A análise identificou que o projeto possui uma base funcional, mas está faltando a implementação das funcionalidades principais relacionadas ao gerenciamento de pluviômetros e geração de mapas.

---

## 🏗️ Estrutura Atual do Projeto

### Frontend (React Native + Expo)
- **Framework**: React Native com Expo (~54.0.30)
- **Navegação**: React Navigation (Stack + Bottom Tabs)
- **Autenticação**: Context API com AsyncStorage
- **Telas**:
  - `DashboardScreen.tsx` - Exibe dados básicos (temperatura, umidade, chuva)
  - `HistoryScreen.tsx` - Vazia (apenas placeholder)
  - `SettingsScreen.tsx` - Vazia (apenas placeholder)
  - `LoginScreen.tsx` - Tela de login

### Backend (Node.js + Express)
- **Framework**: Express 5.2.1
- **Banco de Dados**: PostgreSQL (pg 8.16.3)
- **Autenticação**: JWT + bcrypt
- **Estrutura**:
  - Rotas: `/auth/login`, `/dashboard`
  - Serviços: `dashboard.service.js`
  - Controllers: `dashboard.controller.js`

---

## ✅ Funcionalidades Implementadas

1. **Autenticação**
   - Login com JWT
   - Context API para gerenciamento de estado
   - Persistência de token no AsyncStorage

2. **Dashboard Básico**
   - Exibição de última leitura (temperatura, umidade, chuva_mm)
   - Pull-to-refresh
   - Integração com API

3. **Estrutura de Navegação**
   - Tab Navigator com 3 abas (Dashboard, Histórico, Configurações)
   - Stack Navigator para autenticação

---

## ❌ Funcionalidades Faltantes (Requisitos)

### 1. **Cadastro de Pluviômetros com Localização**
- ❌ Não existe tela/formulário para cadastrar pluviômetros
- ❌ Não existe tabela no banco para armazenar pluviômetros
- ❌ Não existe API endpoint para CRUD de pluviômetros
- ❌ Não há captura de coordenadas GPS (latitude/longitude)

### 2. **Anotações de Chuva por Data**
- ❌ Não existe tela para registrar chuva em um pluviômetro específico
- ❌ Não existe tabela para armazenar medições de chuva por pluviômetro
- ❌ Não existe API endpoint para criar/consultar medições
- ❌ Não há seleção de data para as medições

### 3. **Geração de Mapas KML**
- ❌ Não existe funcionalidade para gerar arquivos .kml
- ❌ Não há biblioteca instalada para manipulação de KML
- ❌ Não há exportação de dados geográficos

### 4. **Visualizações no Dashboard**
- ❌ **Chuva média por dia**: Não calculada
- ❌ **Máxima entre pluviômetros**: Não calculada
- ❌ **Totais semanais**: Existe query mas não está sendo exibida
- ❌ **Totais mensais**: Não implementado
- ❌ **Total geral da safra**: Não implementado

---

## 🔍 Análise Detalhada do Código

### Frontend

#### `DashboardScreen.tsx`
- **Problema**: Busca dados de uma tabela `leituras` genérica
- **Dados exibidos**: Apenas última leitura (temperatura, umidade, chuva_mm)
- **Falta**: Estatísticas agregadas (média, máxima, totais)

#### `HistoryScreen.tsx`
- **Status**: Vazia, apenas placeholder
- **Necessário**: Lista de medições históricas por pluviômetro

#### `SettingsScreen.tsx`
- **Status**: Vazia, apenas placeholder
- **Necessário**: Gerenciamento de pluviômetros (CRUD)

#### `api.ts`
- **Status**: Arquivo vazio
- **Necessário**: Centralizar chamadas à API

### Backend

#### `dashboard.service.js`
- **Query atual**: Busca última leitura da tabela `leituras`
- **Problema**: Não considera múltiplos pluviômetros
- **Dados hardcoded**: `chuva7dias` e `chuva7diasAnterior` são arrays fixos

#### Estrutura do Banco de Dados (Inferida)
- **Tabela `usuarios`**: Existe (usada no login)
- **Tabela `leituras`**: Existe (usada no dashboard)
- **Tabela `pluviometros`**: ❌ Não existe
- **Tabela `medicoes`**: ❌ Não existe

---

## 📊 Estrutura de Dados Necessária

### Tabelas que Precisam Ser Criadas

#### 1. `pluviometros`
```sql
CREATE TABLE pluviometros (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  usuario_id INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 2. `medicoes`
```sql
CREATE TABLE medicoes (
  id SERIAL PRIMARY KEY,
  pluviometro_id INTEGER REFERENCES pluviometros(id),
  data DATE NOT NULL,
  chuva_mm DECIMAL(5, 2) NOT NULL,
  observacoes TEXT,
  usuario_id INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(pluviometro_id, data)
);
```

---

## 🎯 Plano de Implementação Sugerido

### Fase 1: Estrutura de Dados
1. Criar migrations SQL para as novas tabelas
2. Atualizar schema do banco

### Fase 2: Backend - APIs
1. **Pluviômetros**:
   - `GET /pluviometros` - Listar pluviômetros do usuário
   - `POST /pluviometros` - Cadastrar novo pluviômetro
   - `PUT /pluviometros/:id` - Atualizar pluviômetro
   - `DELETE /pluviometros/:id` - Deletar pluviômetro

2. **Medições**:
   - `GET /medicoes` - Listar medições (com filtros)
   - `POST /medicoes` - Registrar nova medição
   - `PUT /medicoes/:id` - Atualizar medição
   - `DELETE /medicoes/:id` - Deletar medição

3. **Dashboard**:
   - `GET /dashboard` - Estatísticas agregadas:
     - Chuva média por dia
     - Máxima entre pluviômetros
     - Totais semanais, mensais e da safra

4. **KML**:
   - `GET /kml/export` - Gerar arquivo KML com dados de chuva

### Fase 3: Frontend - Telas
1. **SettingsScreen**: Gerenciar pluviômetros
   - Lista de pluviômetros
   - Formulário de cadastro (com GPS)
   - Edição/exclusão

2. **HistoryScreen**: Histórico de medições
   - Lista de medições por pluviômetro
   - Filtros por data
   - Formulário para nova medição

3. **DashboardScreen**: Estatísticas
   - Cards com médias, máximas e totais
   - Gráficos (opcional)

### Fase 4: Funcionalidades Avançadas
1. Geração de KML
2. Visualização de mapa (opcional)
3. Exportação de relatórios

---

## 📦 Dependências Necessárias

### Frontend
- `expo-location` - Para capturar GPS
- `react-native-maps` (opcional) - Para visualização de mapas
- `date-fns` - Para manipulação de datas

### Backend
- `@xmldom/xmldom` ou `xml2js` - Para geração de KML
- Middleware de autenticação (já existe, mas precisa ser aplicado)

---

## 🔧 Problemas Identificados

1. **IP Hardcoded**: `DashboardScreen.tsx` linha 14 tem IP fixo (`10.0.0.106`)
2. **API Service Vazio**: `api.ts` está vazio
3. **Sem Tratamento de Erros**: Falta tratamento adequado de erros nas chamadas
4. **Sem Validação**: Não há validação de dados no backend
5. **Sem Middleware de Auth**: Rotas não estão protegidas (exceto login)

---

## 📝 Conclusão

O projeto possui uma base sólida com autenticação e estrutura de navegação, mas **faltam as funcionalidades principais** relacionadas ao gerenciamento de pluviômetros e medições. É necessário implementar:

1. ✅ Estrutura de banco de dados para pluviômetros e medições
2. ✅ APIs RESTful para CRUD
3. ✅ Telas de gerenciamento no frontend
4. ✅ Cálculos de estatísticas agregadas
5. ✅ Geração de arquivos KML

**Prioridade**: Alta - As funcionalidades core do aplicativo não estão implementadas.
