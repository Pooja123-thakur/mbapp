import { apiClient } from '@/api/client';
import { ApiError, isApiError } from '@/api/types/errors';
import { setTokens } from '@/auth/services/tokenService';
import { resolveAuthPaths } from '@/config/authApiPaths';
import { isApiBaseUrlConfigured, resolveApiBaseUrl } from '@/config/env';
import type { ResetPasswordRequestValues } from '@/features/auth/schemas/reset-password-request.schema';
import type { SignInValues } from '@/features/auth/schemas/sign-in.schema';
import type { SignUpValues } from '@/features/auth/schemas/sign-up.schema';
import type { OtpContext } from '@/features/auth/stores/authModalStore';

import {
  extractResetToken,
  extractTokensFromAuthPayload,
} from './authResponse';

function ensureApiReachable() {
  if (!isApiBaseUrlConfigured()) {
    throw new ApiError(
      'EXPO_PUBLIC_API_BASE_URL is not set. Use your machine LAN IP, or an https tunnel URL (see .env.example).',
      { code: 'unknown' },
    );
  }
}

/** Same-origin path only — full base URL comes from EXPO_PUBLIC_API_BASE_URL. */
function logFailedRequest(path: string, err: unknown) {
  const base = resolveApiBaseUrl();
  if (__DEV__ && isApiError(err)) {
    console.warn(
      `[authApi] POST ${base}${path} failed:`,
      err.message,
      err.details,
    );
  }
}

/** Same contract as the Next.js client: Google OAuth access token in `credential`. */
export async function authGoogleLogin(credential: string) {
  ensureApiReachable();
  const { googleLogin: path } = resolveAuthPaths();
  try {
    const { data } = await apiClient.post<unknown>(path, { credential });
    const tokens = extractTokensFromAuthPayload(data);
    if (tokens) {
      await setTokens(tokens);
    }
    return { data, tokens };
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}

export async function authSignIn(body: SignInValues) {
  ensureApiReachable();
  const { signIn: path } = resolveAuthPaths();
  try {
    const { data } = await apiClient.post<unknown>(path, body);
    const tokens = extractTokensFromAuthPayload(data);
    if (tokens) {
      await setTokens(tokens);
    }
    return { data, tokens };
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}

export async function authSignUp(values: SignUpValues) {
  ensureApiReachable();
  const { signUp: path } = resolveAuthPaths();
  const payload = {
    full_name: values.name,
    email: values.email,
    password: values.password,
  };
  try {
    const { data } = await apiClient.post<unknown>(path, payload);
    const tokens = extractTokensFromAuthPayload(data);
    if (tokens) {
      await setTokens(tokens);
    }
    return { data, tokens };
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}

/**
 * Signup verify uses `/api/auth/signup-verify-otp` with `{ email, otp }`.
 * The backend does not return tokens — sign in after verification.
 */
export async function authVerifyOtp(input: {
  email: string;
  code: string;
  source: OtpContext['source'];
}) {
  ensureApiReachable();
  const { verifyOtp: path } = resolveAuthPaths();
  const body = {
    email: input.email,
    otp: input.code,
  };
  try {
    const { data } = await apiClient.post<unknown>(path, body);
    const tokens = extractTokensFromAuthPayload(data);
    if (tokens) {
      await setTokens(tokens);
    }
    const resetToken = extractResetToken(data);
    return { data, tokens, resetToken };
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}

/** Signup resend uses `/api/auth/signup-resend-otp` with `{ email }` only. */
export async function authResendOtp(input: {
  email: string;
  source: OtpContext['source'];
}) {
  ensureApiReachable();
  const { resendOtp: path } = resolveAuthPaths();
  try {
    await apiClient.post(path, { email: input.email });
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}

export async function authForgotPassword(body: ResetPasswordRequestValues) {
  ensureApiReachable();
  const { forgotPassword: path } = resolveAuthPaths();
  try {
    await apiClient.post(path, body);
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}

export async function authVerifyResetPasswordOtp(input: {
  email: string;
  otp: string;
}) {
  ensureApiReachable();
  const { verifyResetOtp: path } = resolveAuthPaths();
  try {
    await apiClient.post(path, input);
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}

export async function authResetPassword(input: {
  email: string;
  otp: string;
  new_password: string;
  confirm_password: string;
}) {
  ensureApiReachable();
  const { resetPassword: path } = resolveAuthPaths();
  try {
    await apiClient.post(path, input);
  } catch (e) {
    logFailedRequest(path, e);
    throw e;
  }
}
