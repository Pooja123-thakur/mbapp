import Constants from 'expo-constants';

import { type ClientEnv, clientEnvSchema } from './schema';

type Extra = {
  appEnv?: string;
  apiBaseUrl?: string;
  apiAuthSignInPath?: string;
  apiAuthSignUpPath?: string;
  apiAuthVerifyOtpPath?: string;
  apiAuthResendOtpPath?: string;
  apiAuthForgotPasswordPath?: string;
  apiAuthVerifyResetOtpPath?: string;
  apiAuthResetPasswordPath?: string;
  apiAuthGoogleLoginPath?: string;
  googleWebClientId?: string;
  googleAndroidClientId?: string;
  googleIosClientId?: string;
};

let cached: ClientEnv | null = null;

function pickEnv(
  extraValue: string | undefined,
  publicKey: string,
): string | undefined {
  const fromExtra = extraValue?.trim();
  if (fromExtra) {
    return fromExtra;
  }
  const fromPublic = process.env[publicKey]?.trim();
  return fromPublic || undefined;
}

export function getClientEnv(): ClientEnv {
  if (cached) {
    return cached;
  }

  const extra = Constants.expoConfig?.extra as Extra | undefined;
  const parsed = clientEnvSchema.safeParse({
    APP_ENV: extra?.appEnv ?? process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
    API_BASE_URL: pickEnv(extra?.apiBaseUrl, 'EXPO_PUBLIC_API_BASE_URL'),
    GOOGLE_WEB_CLIENT_ID: pickEnv(
      extra?.googleWebClientId,
      'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
    ),
    GOOGLE_ANDROID_CLIENT_ID: pickEnv(
      extra?.googleAndroidClientId,
      'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID',
    ),
    GOOGLE_IOS_CLIENT_ID: pickEnv(
      extra?.googleIosClientId,
      'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
    ),
    API_AUTH_GOOGLE_LOGIN_PATH: pickEnv(
      extra?.apiAuthGoogleLoginPath,
      'EXPO_PUBLIC_API_AUTH_GOOGLE_LOGIN_PATH',
    ),
    API_AUTH_SIGN_IN_PATH: pickEnv(
      extra?.apiAuthSignInPath,
      'EXPO_PUBLIC_API_AUTH_SIGN_IN_PATH',
    ),
    API_AUTH_SIGN_UP_PATH: pickEnv(
      extra?.apiAuthSignUpPath,
      'EXPO_PUBLIC_API_AUTH_SIGN_UP_PATH',
    ),
    API_AUTH_VERIFY_OTP_PATH: pickEnv(
      extra?.apiAuthVerifyOtpPath,
      'EXPO_PUBLIC_API_AUTH_VERIFY_OTP_PATH',
    ),
    API_AUTH_RESEND_OTP_PATH: pickEnv(
      extra?.apiAuthResendOtpPath,
      'EXPO_PUBLIC_API_AUTH_RESEND_OTP_PATH',
    ),
    API_AUTH_FORGOT_PASSWORD_PATH: pickEnv(
      extra?.apiAuthForgotPasswordPath,
      'EXPO_PUBLIC_API_AUTH_FORGOT_PASSWORD_PATH',
    ),
    API_AUTH_VERIFY_RESET_OTP_PATH: pickEnv(
      extra?.apiAuthVerifyResetOtpPath,
      'EXPO_PUBLIC_API_AUTH_VERIFY_RESET_OTP_PATH',
    ),
    API_AUTH_RESET_PASSWORD_PATH: pickEnv(
      extra?.apiAuthResetPasswordPath,
      'EXPO_PUBLIC_API_AUTH_RESET_PASSWORD_PATH',
    ),
  });

  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => i.message).join(' ');
    throw new Error(`Environment validation failed: ${message}`);
  }

  cached = parsed.data;
  return cached;
}

export function resolveApiBaseUrl(): string {
  const env = getClientEnv();
  const raw = env.API_BASE_URL?.trim() ?? '';
  if (raw.length > 0) {
    return raw.replace(/\/$/, '');
  }
  return '';
}

export function isApiBaseUrlConfigured(): boolean {
  return resolveApiBaseUrl().length > 0;
}
