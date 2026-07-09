import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { TOKEN_STORAGE_KEYS } from '@/auth/storage/keys';

function getWebStorage() {
  if (Platform.OS !== 'web') return null;
  if (typeof globalThis === 'undefined') return null;
  return globalThis.localStorage ?? null;
}

export async function getAccessToken(): Promise<string | null> {
  const webStorage = getWebStorage();
  if (webStorage) {
    return webStorage.getItem(TOKEN_STORAGE_KEYS.accessToken);
  }
  return SecureStore.getItemAsync(TOKEN_STORAGE_KEYS.accessToken);
}

export async function getRefreshToken(): Promise<string | null> {
  const webStorage = getWebStorage();
  if (webStorage) {
    return webStorage.getItem(TOKEN_STORAGE_KEYS.refreshToken);
  }
  return SecureStore.getItemAsync(TOKEN_STORAGE_KEYS.refreshToken);
}

export async function setTokens(input: {
  accessToken: string;
  refreshToken?: string;
}) {
  const webStorage = getWebStorage();
  if (webStorage) {
    webStorage.setItem(TOKEN_STORAGE_KEYS.accessToken, input.accessToken);
    if (input.refreshToken) {
      webStorage.setItem(TOKEN_STORAGE_KEYS.refreshToken, input.refreshToken);
    }
    return;
  }

  await SecureStore.setItemAsync(
    TOKEN_STORAGE_KEYS.accessToken,
    input.accessToken,
  );
  if (input.refreshToken) {
    await SecureStore.setItemAsync(
      TOKEN_STORAGE_KEYS.refreshToken,
      input.refreshToken,
    );
  }
}

export async function clearTokens() {
  const webStorage = getWebStorage();
  if (webStorage) {
    webStorage.removeItem(TOKEN_STORAGE_KEYS.accessToken);
    webStorage.removeItem(TOKEN_STORAGE_KEYS.refreshToken);
    return;
  }

  try {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEYS.accessToken);
  } catch {
    // ignore missing keys
  }
  try {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEYS.refreshToken);
  } catch {
    // ignore missing keys
  }
}
