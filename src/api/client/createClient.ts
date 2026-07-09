import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
  isAxiosError,
} from 'axios';

import { runExclusiveRefresh } from '@/api/interceptors/refreshQueue';
import { attachAuthHeader } from '@/api/interceptors/request';
import { normalizeAxiosError } from '@/api/interceptors/response';
import { clearTokens } from '@/auth/services/tokenService';
import { resolveApiBaseUrl } from '@/config/env';

export type CreateApiClientOptions = {
  refreshSession?: () => Promise<void>;
};

export function createApiClient(options: CreateApiClientOptions = {}) {
  const { refreshSession } = options;

  // `axios.create` is the supported public API for instance configuration.
  // eslint-disable-next-line import/no-named-as-default-member
  const client = axios.create({
    baseURL: resolveApiBaseUrl(),
    timeout: 30_000,
    headers: {
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use(attachAuthHeader);

  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<unknown>) => {
      if (!isAxiosError(error) || !error.config) {
        throw error instanceof Error ? error : new Error('Unknown error');
      }

      const config = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

      if (error.response?.status === 401 && refreshSession && !config._retry) {
        config._retry = true;
        try {
          await runExclusiveRefresh(refreshSession);
          return client.request(config);
        } catch {
          await clearTokens();
        }
      }

      throw normalizeAxiosError(error);
    },
  );

  return client;
}
