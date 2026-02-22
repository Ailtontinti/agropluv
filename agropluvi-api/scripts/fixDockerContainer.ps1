# Script PowerShell para corrigir o container PostgreSQL
# Este script para, remove e recria o container com a porta mapeada

Write-Host "`n🔍 Verificando container PostgreSQL...`n" -ForegroundColor Cyan

# Verificar se o container existe
$container = docker ps -a --filter "name=postgres-agropluvi" --format "{{.Names}}"

if ($container -eq "postgres-agropluvi") {
    Write-Host "⚠️  Container encontrado. Parando e removendo...`n" -ForegroundColor Yellow
    
    # Parar container
    docker stop postgres-agropluvi
    Write-Host "✅ Container parado" -ForegroundColor Green
    
    # Remover container (mantendo volumes)
    docker rm postgres-agropluvi
    Write-Host "✅ Container removido`n" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Container não encontrado. Prosseguindo...`n" -ForegroundColor Blue
}

Write-Host "🚀 Criando novo container com porta mapeada...`n" -ForegroundColor Cyan

# Criar novo container com porta mapeada
docker run --name postgres-agropluvi `
  -e POSTGRES_PASSWORD=senha123 `
  -e POSTGRES_DB=agropluvi `
  -p 5432:5432 `
  -d postgres:latest

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Container criado com sucesso!`n" -ForegroundColor Green
    
    Write-Host "⏳ Aguardando PostgreSQL inicializar (10 segundos)...`n" -ForegroundColor Yellow
    Start-Sleep -Seconds 10
    
    Write-Host "🧪 Testando conexão...`n" -ForegroundColor Cyan
    docker exec postgres-agropluvi psql -U postgres -c "SELECT version();" | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL está funcionando!`n" -ForegroundColor Green
        Write-Host "💡 Agora você pode executar:" -ForegroundColor Cyan
        Write-Host "   node scripts/testConnection.js`n" -ForegroundColor White
    } else {
        Write-Host "⚠️  Aguarde mais alguns segundos para o PostgreSQL inicializar completamente`n" -ForegroundColor Yellow
    }
} else {
    Write-Host "`n❌ Erro ao criar container`n" -ForegroundColor Red
    exit 1
}
