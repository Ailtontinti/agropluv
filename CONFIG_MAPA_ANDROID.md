# Configurar mapa no Android (Google Maps)

O app usa **react-native-maps**. No Android, o mapa do Google exige uma **chave de API**.

## Passos

1. **Criar/usar projeto no Google Cloud**
   - Acesse [Google Cloud Console](https://console.cloud.google.com/).
   - Crie um projeto ou selecione um existente.

2. **Ativar a API**
   - Em **APIs e serviços** > **Biblioteca**, busque por **Maps SDK for Android**.
   - Ative **Maps SDK for Android**.

3. **Criar chave de API**
   - Vá em **APIs e serviços** > **Credenciais**.
   - Clique em **Criar credenciais** > **Chave de API**.
   - (Recomendado) Restrinja a chave: **Restrição de aplicativo** > **Aplicativos Android**.
   - Informe o nome do pacote: `com.ailtont.agropluvi`.
   - Para builds de desenvolvimento, adicione a impressão digital SHA-1 do seu keystore de debug (veja como obter no EAS/Expo ou com `keytool`).

4. **Colocar a chave no projeto**
   - Abra `app.json`.
   - Em `expo.android.config.googleMaps.apiKey`, substitua `SUA_CHAVE_GOOGLE_MAPS_ANDROID` pela chave que você criou.

5. **Gerar novo build**
   - A chave é lida em tempo de build. É necessário compilar de novo:
   ```bash
   eas build --platform android --profile preview
   ```
   - Ou, para desenvolvimento: `npm run build:android:dev`

Sem a chave válida, o mapa no Android pode não carregar ou exibir marca d’água. No iOS o mapa usa o Apple Maps e não precisa de chave do Google.
