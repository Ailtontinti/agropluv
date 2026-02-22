# Script para Popular Dados de Chuva

Este script gera dados simulados de chuva para testar o dashboard, gráficos e alertas do sistema.

## 🚀 Como Usar

### Opção 1: Usando npm (Recomendado)

No diretório `agropluvi-api`, execute:

```bash
npm run popular-dados
```

### Opção 2: Executando diretamente

```bash
node scripts/popularDadosChuva.js
```

## 📋 Pré-requisitos

1. **Banco de dados configurado**: Certifique-se de que o PostgreSQL está rodando
2. **Variáveis de ambiente**: O arquivo `.env` deve estar configurado com as credenciais do banco
3. **Tabelas criadas**: As migrations devem ter sido executadas (usuarios, pluviometros, medicoes)

## 📊 O que o script faz?

1. **Verifica/Cria usuário**: 
   - Busca o usuário `admin@agropluvi.com`
   - Se não existir, cria automaticamente (senha: `123456`)

2. **Verifica/Cria pluviômetros**:
   - Se não houver pluviômetros, cria 3 de exemplo:
     - Pluviômetro Principal
     - Pluviômetro Sul
     - Pluviômetro Norte

3. **Gera dados de chuva**:
   - **Últimos 30 dias** de medições
   - **Variação realista**: Simula padrões de chuva com variações
   - **Múltiplos pluviômetros**: Dados para cada pluviômetro cadastrado
   - **Alertas automáticos**: Alguns dias com chuva >= 50mm (para testar alertas)
   - **Dias sem chuva**: Inclui alguns dias sem precipitação

## 📈 Características dos Dados

- **Padrão semanal**: Mais chuva em quintas e sextas-feiras
- **Variação entre pluviômetros**: Cada pluviômetro tem ±20% de variação
- **Dias de alerta**: Aproximadamente 1 em cada 8 dias com chuva >= 50mm
- **Dias sem chuva**: Aproximadamente 20% dos dias sem precipitação
- **Chuva normal**: Entre 0-45mm na maioria dos dias

## ⚠️ Importante

- O script usa `INSERT ... ON CONFLICT DO UPDATE`, então pode ser executado múltiplas vezes
- Se já existirem medições para uma data/pluviômetro, elas serão atualizadas
- Os dados são gerados de forma aleatória, então cada execução produz resultados diferentes

## ✅ Resultado Esperado

Após executar o script, você verá:

- ✅ Confirmação de conexão com o banco
- ✅ Status do usuário (criado ou encontrado)
- ✅ Status dos pluviômetros (criados ou encontrados)
- ✅ Progresso da geração de dados
- ✅ Estatísticas finais:
  - Chuva hoje
  - Chuva semanal
  - Chuva mensal

## 🎯 Testando o Dashboard

Após executar o script:

1. Abra o app no dispositivo/emulador
2. Faça login com: `admin@agropluvi.com` / `123456`
3. Acesse o Dashboard
4. Verifique:
   - ✅ Gráfico de barras com dados dos últimos 30 dias
   - ✅ Resumo com valores de chuva (diária, semanal, mensal)
   - ✅ Alertas quando chuva diária >= 50mm
   - ✅ Mapa de intensidade colorido
   - ✅ Histórico de chuvas interativo

## 🔄 Executar Novamente

Para gerar novos dados (sobrescrever os existentes):

```bash
npm run popular-dados
```

Os dados antigos serão atualizados com novos valores aleatórios.
