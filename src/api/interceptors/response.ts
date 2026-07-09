import type { AxiosError } from 'axios';

import { ApiError } from '@/api/types/errors';

function mapStatusToCode(status?: number): ApiError['code'] {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  if (status === 422) return 'validation';
  if (status && status >= 500) return 'server';
  return 'unknown';
}

function extractResponseMessage(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') {
    return undefined;
  }
  const body = data as Record<string, unknown>;
  if (typeof body.message === 'string' && body.message.length > 0) {
    return body.message;
  }
  const detail = body.detail;
  if (typeof detail === 'string' && detail.length > 0) {
    return detail;
  }
  if (Array.isArray(detail)) {
    const parts = detail
      .map((item) => {
        if (typeof item === 'string') {
          return item;
        }
        if (item && typeof item === 'object' && 'msg' in item) {
          const msg = (item as { msg?: unknown }).msg;
          return typeof msg === 'string' ? msg : undefined;
        }
        return undefined;
      })
      .filter((s): s is string => Boolean(s));
    if (parts.length > 0) {
      return parts.join('. ');
    }
  }
  return undefined;
}

const NETWORK_ERROR_MESSAGE =
  'Cannot reach the API server. Check that the phone and PC are on the same Wi‑Fi, the backend runs with --host 0.0.0.0 --port 8000, and you rebuilt the app after the latest env/network changes.';

export function normalizeAxiosError(error: AxiosError<unknown>): ApiError {
  const status = error.response?.status;
  const isNetwork =
    error.code === 'ERR_NETWORK' || error.message === 'Network Error';

  const message = isNetwork
    ? NETWORK_ERROR_MESSAGE
    : extractResponseMessage(error.response?.data) ||
      error.message ||
      'Request failed';

  return new ApiError(message, {
    status,
    code: isNetwork ? 'network' : mapStatusToCode(status),
    details: error.response?.data,
  });
}
