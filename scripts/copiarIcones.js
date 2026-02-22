const fs = require('fs');
const path = require('path');

// Função para copiar arquivo
function copiarArquivo(origem, destino) {
  try {
    fs.copyFileSync(origem, destino);
    console.log(`✅ Copiado: ${path.basename(destino)}`);
    return true;
  } catch (error) {
    console.error(`❌ Erro ao copiar ${origem}:`, error.message);
    return false;
  }
}

// Diretórios
const srcDir = path.join(__dirname, '..', 'src', 'main', 'res');
const assetsDir = path.join(__dirname, '..', 'assets');

// Criar pasta assets se não existir
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
  console.log('📁 Pasta assets criada');
}

console.log('🔄 Copiando ícones do Android para Expo...\n');

// Priorizar resoluções mais altas (xxxhdpi > xxhdpi > xhdpi)
const resolucoes = ['mipmap-xxxhdpi', 'mipmap-xxhdpi', 'mipmap-xhdpi', 'mipmap-hdpi', 'mipmap-mdpi'];

let iconePrincipalEncontrado = false;
let iconeForegroundEncontrado = false;
let iconeBackgroundEncontrado = false;

// Copiar ícone principal (icon.png)
for (const res of resolucoes) {
  const origemIcone = path.join(srcDir, res, 'ic_launcher.png');
  if (fs.existsSync(origemIcone) && !iconePrincipalEncontrado) {
    const destino = path.join(assetsDir, 'icon.png');
    if (copiarArquivo(origemIcone, destino)) {
      iconePrincipalEncontrado = true;
      console.log(`   📍 Usado: ${res}/ic_launcher.png\n`);
      break;
    }
  }
}

// Copiar ícone foreground para adaptive-icon
for (const res of resolucoes) {
  const origemForeground = path.join(srcDir, res, 'ic_launcher_foreground.png');
  if (fs.existsSync(origemForeground) && !iconeForegroundEncontrado) {
    const destino = path.join(assetsDir, 'adaptive-icon.png');
    if (copiarArquivo(origemForeground, destino)) {
      iconeForegroundEncontrado = true;
      console.log(`   📍 Usado: ${res}/ic_launcher_foreground.png\n`);
      break;
    }
  }
}

// Copiar ícone foreground para splash (ou usar o principal)
for (const res of resolucoes) {
  const origemSplash = path.join(srcDir, res, 'ic_launcher_foreground.png');
  if (fs.existsSync(origemSplash)) {
    const destino = path.join(assetsDir, 'splash-icon.png');
    copiarArquivo(origemSplash, destino);
    console.log(`   📍 Usado: ${res}/ic_launcher_foreground.png\n`);
    break;
  }
}

// Copiar ícone principal para favicon
if (iconePrincipalEncontrado) {
  const origemIcone = path.join(assetsDir, 'icon.png');
  const destino = path.join(assetsDir, 'favicon.png');
  copiarArquivo(origemIcone, destino);
}

console.log('\n📋 Resumo:');
console.log(`   ${iconePrincipalEncontrado ? '✅' : '❌'} icon.png`);
console.log(`   ${iconeForegroundEncontrado ? '✅' : '❌'} adaptive-icon.png`);
console.log(`   ${fs.existsSync(path.join(assetsDir, 'splash-icon.png')) ? '✅' : '❌'} splash-icon.png`);
console.log(`   ${fs.existsSync(path.join(assetsDir, 'favicon.png')) ? '✅' : '❌'} favicon.png`);

if (iconePrincipalEncontrado && iconeForegroundEncontrado) {
  console.log('\n✅ Ícones copiados com sucesso!');
  console.log('\n💡 Nota: O Expo pode precisar de ícones em 1024x1024px.');
  console.log('   Se os ícones não aparecerem corretamente, redimensione-os para 1024x1024px.');
} else {
  console.log('\n⚠️  Alguns ícones não foram encontrados.');
}
