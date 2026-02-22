# Script de População do Banco de Dados

Este script popula o banco de dados do AgroPluvi com dados de exemplo para desenvolvimento e testes.

## O que o script faz?

O script `popularBanco.js` cria dados de exemplo para todas as tabelas do sistema:

1. **Usuários**: Cria 4 usuários de exemplo com credenciais padrão
2. **Pluviômetros**: Cria vários pluviômetros distribuídos entre os usuários
3. **Talhões**: Cria talhões (propriedades rurais) associados aos usuários
4. **Medições**: Gera dados de chuva realistas para os últimos 60 dias (ou período especificado)

## Requisitos

- Banco de dados PostgreSQL configurado e rodando
- Variáveis de ambiente configuradas no arquivo `.env` (na raiz de `agropluvi-api/`)
- Dependências instaladas (`npm install`)

## Como usar

### Método 1: Via npm script (recomendado)

```bash
cd agropluvi-api
npm run popular-banco
```

### Método 2: Execução direta

```bash
cd agropluvi-api
node scripts/popularBanco.js
```

### Personalizar número de dias

Você pode especificar quantos dias retroativos de dados de chuva deseja gerar:

```bash
# Gerar dados para os últimos 30 dias
node scripts/popularBanco.js 30

# Gerar dados para os últimos 90 dias
node scripts/popularBanco.js 90
```

## Dados criados

### Usuários

| Nome | Email | Senha |
|------|-------|-------|
| Administrador | admin@agropluvi.com | 123456 |
| João Silva | joao.silva@agropluvi.com | 123456 |
| Maria Santos | maria.santos@agropluvi.com | 123456 |
| Pedro Oliveira | pedro.oliveira@agropluvi.com | 123456 |

### Pluviômetros

- **Administrador**: 3 pluviômetros (Principal, Sul, Norte)
- **João Silva**: 2 pluviômetros (Estação Central, Setor A)
- **Maria Santos**: 1 pluviômetro (Posto 1)

### Talhões

- **Administrador**: 3 talhões (Soja, Milho, Pastagem)
- **João Silva**: 2 talhões (Café, Cana)
- **Maria Santos**: 1 talhão (Fazenda Norte)

### Medições de Chuva

- Dados gerados com valores realistas variando entre 0-65mm
- Alguns dias têm chuva intensa (>=50mm) para testar alertas
- Variação entre pluviômetros do mesmo dia (±20%)
- Padrões semanais de chuva para maior realismo

## Características

- **Idempotente**: Pode ser executado múltiplas vezes sem criar duplicatas
- **Inteligente**: Verifica dados existentes antes de criar
- **Estatísticas**: Exibe resumo completo ao final da execução
- **Flexível**: Permite personalizar período de dados gerados

## Saída do Script

O script exibe:
- Progresso da criação de cada entidade
- Estatísticas gerais (total de usuários, pluviômetros, talhões, medições)
- Estatísticas de chuva (hoje, semanal, mensal, média geral)
- Credenciais de acesso para teste
- Dicas de uso

## Solução de Problemas

### Erro de conexão

Certifique-se de que:
- O banco de dados está rodando
- As variáveis de ambiente estão configuradas corretamente
- O arquivo `.env` está na raiz de `agropluvi-api/`

### Erro de permissão

Certifique-se de que o usuário do banco tem permissões para:
- CREATE (criar registros)
- INSERT (inserir dados)
- UPDATE (atualizar dados)

### Dados duplicados

O script verifica dados existentes antes de criar. Se precisar limpar e recriar:

1. Execute as migrations novamente (ou DELETE manual)
2. Execute o script novamente

## Notas

- Os dados são gerados com coordenadas próximas a São Paulo (latitude -23.55, longitude -46.63)
- A senha padrão de todos os usuários é `123456` (certifique-se de alterar em produção)
- Os dados de chuva são gerados aleatoriamente, mas seguem padrões realistas
