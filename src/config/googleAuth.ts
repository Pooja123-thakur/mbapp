import { getClientEnv } from '@/config/env';

export type GoogleAuthConfig = {
  webClientId: string;
  androidClientId?: string;
  iosClientId?: string;
};

export function resolveGoogleAuthConfig(): GoogleAuthConfig {
  const env = getClientEnv();
  const webClientId = env.GOOGLE_WEB_CLIENT_ID?.trim() ?? '';
  const androidClientId = env.GOOGLE_ANDROID_CLIENT_ID?.trim() || undefined;
  const iosClientId = env.GOOGLE_IOS_CLIENT_ID?.trim() || undefined;

  return { webClientId, androidClientId, iosClientId };
}

/**
 * Web application client ID (same as website `NEXT_PUBLIC_GOOGLE_CLIENT_ID`).
 * Native Google Sign-In uses this for access tokens; Android OAuth client is package + SHA-1.
 */
export function isGoogleSignInConfigured(): boolean {
  return resolveGoogleAuthConfig().webClientId.length > 0;
}
