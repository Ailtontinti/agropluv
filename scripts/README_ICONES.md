# 📱 Configuração de Ícones do Aplicativo

Este guia explica como os ícones do aplicativo foram configurados.

## 📂 Estrutura de Ícones

Os ícones nativos do Android estão localizados em:
```
src/main/res/
├── mipmap-xxxhdpi/    (192x192px - maior resolução)
├── mipmap-xxhdpi/     (144x144px)
├── mipmap-xhdpi/      (96x96px)
├── mipmap-hdpi/       (72x72px)
├── mipmap-mdpi/       (48x48px)
└── mipmap-anydpi-v26/ (configuração adaptativa)
```

## 🎯 Ícones para Expo

Os ícones foram copiados para a pasta `assets/` no formato exigido pelo Expo:

- **`icon.png`** - Ícone principal do app (usado em iOS e como fallback)
- **`adaptive-icon.png`** - Ícone adaptativo para Android (foreground)
- **`splash-icon.png`** - Ícone da tela de splash
- **`favicon.png`** - Favicon para versão web

## 🔄 Como Copiar Ícones

Execute o script de cópia:

```bash
npm run copiar-icones
```

Ou manualmente:

```bash
node scripts/copiarIcones.js
```

O script:
1. Busca os ícones na maior resolução disponível (xxxhdpi > xxhdpi > xhdpi...)
2. Copia para `assets/` nos formatos corretos
3. Garante que todos os ícones necessários estejam presentes

## 📝 Configuração no app.json

O arquivo `app.json` já está configurado para usar os ícones:

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash-icon.png",
      "backgroundColor": "#ffffff"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```

## 🎨 Personalização

### Cor de Fundo do Ícone Adaptativo

Se quiser alterar a cor de fundo do ícone adaptativo no Android, edite o `app.json`:

```json
"android": {
  "adaptiveIcon": {
    "foregroundImage": "./assets/adaptive-icon.png",
    "backgroundColor": "#4CAF50"  // Altere esta cor
  }
}
```

### Tamanhos Recomendados

Para melhor qualidade, os ícones devem ter:

- **icon.png**: 1024x1024px (Expo recomenda)
- **adaptive-icon.png**: 1024x1024px (será redimensionado pelo Android)
- **splash-icon.png**: 2048x2048px ou 1024x1024px

## ✅ Verificação

Após copiar os ícones, verifique:

1. ✅ Ícones existem em `assets/`
2. ✅ `app.json` está configurado corretamente
3. ✅ Execute `expo prebuild` se estiver usando build nativo
4. ✅ Teste o app em um dispositivo/emulador

## 🔧 Resolução de Problemas

### Ícones não aparecem

1. Limpe o cache do Expo:
   ```bash
   npx expo start -c
   ```

2. Rebuild o app nativo:
   ```bash
   npx expo prebuild --clean
   ```

3. Verifique os tamanhos dos arquivos em `assets/`

### Ícones ficam distorcidos

- Certifique-se de que os ícones são quadrados (mesma largura e altura)
- Use imagens com fundo transparente para `adaptive-icon.png`
- O Expo redimensiona automaticamente, mas ícones muito pequenos podem perder qualidade

## 📚 Referências

- [Expo Icon Documentation](https://docs.expo.dev/guides/app-icons/)
- [Android Adaptive Icons](https://developer.android.com/guide/practices/ui_guidelines/icon_design_adaptive)
