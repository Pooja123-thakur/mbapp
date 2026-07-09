import { ApiError } from '@/api/types/errors';
import { getClientEnv } from '@/config/env';

export function requireAuthPath(
  pathValue: string | undefined,
  expoPublicKey: string,
): string {
  const t = pathValue?.trim() ?? '';
  if (!t) {
    throw new ApiError(
      `Set ${expoPublicKey} in your .env (see .env.example).`,
      { code: 'unknown' },
    );
  }
  return t.startsWith('/') ? t : `/${t}`;
}

export type ResolvedAuthPaths = {
  googleLogin: string;
  signIn: string;
  signUp: string;
  verifyOtp: string;
  resendOtp: string;
  forgotPassword: string;
  verifyResetOtp: string;
  resetPassword: string;
};

export function resolveAuthPaths(): ResolvedAuthPaths {
  const e = getClientEnv();
  const googleLogin =
    e.API_AUTH_GOOGLE_LOGIN_PATH?.trim() || '/api/auth/google-login';

  return {
    googleLogin: googleLogin.startsWith('/') ? googleLogin : `/${googleLogin}`,
    signIn: requireAuthPath(
      e.API_AUTH_SIGN_IN_PATH,
      'EXPO_PUBLIC_API_AUTH_SIGN_IN_PATH',
    ),
    signUp: requireAuthPath(
      e.API_AUTH_SIGN_UP_PATH,
      'EXPO_PUBLIC_API_AUTH_SIGN_UP_PATH',
    ),
    verifyOtp: requireAuthPath(
      e.API_AUTH_VERIFY_OTP_PATH,
      'EXPO_PUBLIC_API_AUTH_VERIFY_OTP_PATH',
    ),
    resendOtp: requireAuthPath(
      e.API_AUTH_RESEND_OTP_PATH,
      'EXPO_PUBLIC_API_AUTH_RESEND_OTP_PATH',
    ),
    forgotPassword: requireAuthPath(
      e.API_AUTH_FORGOT_PASSWORD_PATH,
      'EXPO_PUBLIC_API_AUTH_FORGOT_PASSWORD_PATH',
    ),
    verifyResetOtp: requireAuthPath(
      e.API_AUTH_VERIFY_RESET_OTP_PATH,
      'EXPO_PUBLIC_API_AUTH_VERIFY_RESET_OTP_PATH',
    ),
    resetPassword: requireAuthPath(
      e.API_AUTH_RESET_PASSWORD_PATH,
      'EXPO_PUBLIC_API_AUTH_RESET_PASSWORD_PATH',
    ),
  };
}
