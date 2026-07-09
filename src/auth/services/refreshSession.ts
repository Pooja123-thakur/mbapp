import axios from 'axios';

import { ApiError } from '@/api/types/errors';
import {
  clearTokens,
  getRefreshToken,
  setTokens,
} from '@/auth/services/tokenService';
import { isApiBaseUrlConfigured, resolveApiBaseUrl } from '@/config/env';
import { extractTokensFromAuthPayload } from '@/features/auth/services/authResponse';

const REFRESH_PATH = '/api/auth/refresh';

/**
 * Exchange the stored refresh token for new access + refresh tokens.
 * Uses a plain axios call (not apiClient) to avoid 401 retry loops.
 */
export async function refreshSession(): Promise<void> {
  if (!isApiBaseUrlConfigured()) {
    throw new ApiError('EXPO_PUBLIC_API_BASE_URL is not set.', {
      code: 'unknown',
    });
  }

  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    await clearTokens();
    throw new ApiError('Session expired. Please sign in again.', {
      code: 'unauthorized',
    });
  }

  try {
    const { data } = await axios.post<unknown>(
      `${resolveApiBaseUrl()}${REFRESH_PATH}`,
      { refresh_token: refreshToken },
      {
        timeout: 30_000,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      },
    );

    const tokens = extractTokensFromAuthPayload(data);
    if (!tokens?.accessToken) {
      await clearTokens();
      throw new ApiError('Could not refresh session. Please sign in again.', {
        code: 'unauthorized',
      });
    }

    await setTokens(tokens);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    await clearTokens();

    if (axios.isAxiosError(error)) {
      const detail = (error.response?.data as { detail?: string } | undefined)
        ?.detail;
      throw new ApiError(
        typeof detail === 'string' && detail.trim()
          ? detail.trim()
          : 'Session expired. Please sign in again.',
        { code: 'unauthorized', status: error.response?.status },
      );
    }

    throw new ApiError('Session expired. Please sign in again.', {
      code: 'unauthorized',
    });
  }
}
