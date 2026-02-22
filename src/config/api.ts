import Constants from 'expo-constants';

const URL_DEV = 'http://192.168.18.4:3000';

/**
 * URL base da API (backend).
 * - No app compilado: defina em app.json > extra > apiUrl a URL do seu backend (ex: https://sua-api.com).
 * - Em desenvolvimento: deixe apiUrl vazio em app.json; o app usará o IP abaixo.
 * - Celular e PC na mesma Wi‑Fi para desenvolvimento. No Android, usesCleartextTraffic já está ativo para HTTP.
 */
export const API_BASE_URL = 'http://192.168.18.4:3000';
  (typeof Constants.expoConfig?.extra?.apiUrl === 'string' && Constants.expoConfig.extra.apiUrl.trim() !== '')
    ? Constants.expoConfig.extra.apiUrl.replace(/\/$/, '')
    : URL_DEV;
