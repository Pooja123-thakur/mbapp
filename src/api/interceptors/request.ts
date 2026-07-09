import type { InternalAxiosRequestConfig } from 'axios';

import { getAccessToken } from '@/auth/services/tokenService';

export async function attachAuthHeader(config: InternalAxiosRequestConfig) {
  const token = await getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}
