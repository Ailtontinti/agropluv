# 📱 Guia de Compilação - Android e iOS

Este guia explica como compilar o aplicativo AgroPluvi para Android e iOS usando EAS Build (Expo Application Services).

## 📋 Pré-requisitos

### Para Android e iOS:
- Conta no [Expo](https://expo.dev) (gratuita)
- Node.js instalado
- Expo CLI instalado globalmente: `npm install -g eas-cli`

### Para Android (opcional - build local):
- Android Studio instalado
- Java JDK 11 ou superior
- Variáveis de ambiente ANDROID_HOME configuradas

### Para iOS (apenas Mac):
- Xcode instalado (versão mais recente)
- CocoaPods instalado: `sudo gem install cocoapods`
- Conta de desenvolvedor Apple (gratuita para testes, paga para publicação)

---

## 🚀 Método 1: EAS Build (Recomendado - Cloud Build)

O EAS Build compila seu app na nuvem, sem precisar configurar ambientes locais complexos.

### Passo 1: Instalar EAS CLI

```bash
npm install -g eas-cli
```

### Passo 2: Fazer Login no Expo

```bash
eas login
```

Siga as instruções para criar uma conta ou fazer login.

### Passo 3: Configurar o Projeto

```bash
eas build:configure
```

Isso criará um arquivo `eas.json` com as configurações de build.

### Passo 4: Compilar para Android

#### Build de Desenvolvimento (APK para testes):

```bash
eas build --platform android --profile development
```

#### Build de Produção (AAB para Google Play):

```bash
eas build --platform android --profile production
```

### Passo 5: Compilar para iOS

#### Build de Desenvolvimento (para testes):

```bash
eas build --platform ios --profile development
```

**Nota:** Para iOS, você precisará:
- Ter uma conta Apple Developer (gratuita funciona para testes)
- Configurar certificados e perfis de provisionamento (o EAS pode fazer isso automaticamente)

#### Build de Produção (para App Store):

```bash
eas build --platform ios --profile production
```

### Passo 6: Compilar para Ambos

```bash
eas build --platform all
```

### Passo 7: Baixar o Build

Após a compilação, você receberá um link para baixar o arquivo:
- **Android:** arquivo `.apk` (desenvolvimento) ou `.aab` (produção)
- **iOS:** arquivo `.ipa` (requer instalação via TestFlight ou Xcode)

---

## 🔧 Método 2: Build Local (Avançado)

### Android - Build Local

#### Passo 1: Gerar Projeto Android Nativo

```bash
npx expo prebuild --platform android
```

#### Passo 2: Compilar APK

```bash
cd android
./gradlew assembleRelease
```

O APK estará em: `android/app/build/outputs/apk/release/app-release.apk`

#### Passo 3: Assinar o APK (para produção)

1. Gerar keystore:
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore my-upload-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

2. Configurar `android/app/build.gradle` com as informações do keystore.

### iOS - Build Local (apenas Mac)

#### Passo 1: Gerar Projeto iOS Nativo

```bash
npx expo prebuild --platform ios
```

#### Passo 2: Instalar Dependências

```bash
cd ios
pod install
cd ..
```

#### Passo 3: Abrir no Xcode

```bash
open ios/agropluvi.xcworkspace
```

#### Passo 4: Compilar no Xcode

1. Selecione um dispositivo ou simulador
2. Clique em "Product" > "Archive"
3. Siga o assistente para distribuir o app

---

## ⚙️ Configurações Importantes

### Atualizar app.json

Certifique-se de que o `app.json` tenha:

- **Bundle Identifier (iOS):** `com.seuapp.agropluvi`
- **Package Name (Android):** `com.seuapp.agropluvi`
- **Version:** atualizada para cada release
- **Build Number:** incrementado a cada build

### Variáveis de Ambiente

Se você usar variáveis de ambiente (como URL da API), configure-as no EAS:

```bash
eas secret:create --scope project --name API_URL --value "https://sua-api.com"
```

Ou crie um arquivo `.env` e configure no `eas.json`.

---

## 📦 Estrutura do eas.json (Exemplo)

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

---

## 🎯 Comandos Úteis

### Ver builds em andamento:
```bash
eas build:list
```

### Ver detalhes de um build:
```bash
eas build:view [BUILD_ID]
```

### Cancelar um build:
```bash
eas build:cancel [BUILD_ID]
```

### Atualizar configurações:
```bash
eas build:configure
```

---

## 🐛 Solução de Problemas

### Erro: "No credentials found"
Execute: `eas build:configure` novamente.

### Erro: "Build failed"
Verifique os logs: `eas build:view [BUILD_ID]`

### Android: Erro de assinatura
Certifique-se de que o keystore está configurado corretamente.

### iOS: Erro de certificado
O EAS pode gerenciar certificados automaticamente. Execute:
```bash
eas credentials
```

---

## 📱 Distribuição

### Android - Google Play Store

1. Compile o AAB: `eas build --platform android --profile production`
2. Acesse [Google Play Console](https://play.google.com/console)
3. Crie um novo app ou atualize existente
4. Faça upload do arquivo `.aab`

### iOS - App Store

1. Compile o IPA: `eas build --platform ios --profile production`
2. Use EAS Submit: `eas submit --platform ios`
3. Ou faça upload manual via Xcode ou Transporter

### TestFlight (iOS - Testes)

1. Compile: `eas build --platform ios --profile production`
2. Submeta: `eas submit --platform ios`
3. Configure no App Store Connect

---

## 📝 Notas Importantes

1. **Primeira compilação pode demorar** (15-30 minutos) - builds subsequentes são mais rápidos
2. **iOS requer Mac** para builds locais, mas EAS Build funciona em qualquer sistema
3. **Android pode ser compilado** em qualquer sistema operacional
4. **Limites gratuitos do EAS:** 30 builds/mês na conta gratuita
5. **Sempre teste** o build antes de publicar

---

## 🔗 Links Úteis

- [Documentação EAS Build](https://docs.expo.dev/build/introduction/)
- [Expo Dashboard](https://expo.dev)
- [Google Play Console](https://play.google.com/console)
- [App Store Connect](https://appstoreconnect.apple.com)

---

## ✅ Checklist Antes de Compilar

- [ ] Versão atualizada no `app.json`
- [ ] Build number incrementado
- [ ] Ícones e splash screen configurados
- [ ] Variáveis de ambiente configuradas
- [ ] Testado localmente com `expo start`
- [ ] Backend/API acessível (se aplicável)
- [ ] Permissões configuradas (localização, etc.)

---

**Boa sorte com a compilação! 🚀**
