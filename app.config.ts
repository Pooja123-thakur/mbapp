import { config as loadEnv } from 'dotenv';
import type { ExpoConfig } from 'expo/config';
import { existsSync } from 'fs';
import { resolve } from 'path';

/** Expo config is evaluated by Node (no TS path aliases) — load env files here, not from `src/`. */
function loadProjectEnvFiles(projectRoot: string, envName: string) {
  for (const file of [
    '.env',
    '.env.local',
    `.env.${envName}`,
    `.env.${envName}.local`,
  ]) {
    const filePath = resolve(projectRoot, file);
    if (existsSync(filePath)) {
      loadEnv({ path: filePath, override: true });
    }
  }
}

const GOOGLE_CLIENT_SUFFIX = '.apps.googleusercontent.com';

/** iOS URL scheme required by @react-native-google-signin Expo config plugin (derived from Web client ID). */
function googleIosUrlSchemeFromWebClientId(
  webClientId: string,
): string | undefined {
  const id = webClientId.trim();
  if (!id.endsWith(GOOGLE_CLIENT_SUFFIX)) {
    return undefined;
  }
  const bare = id.slice(0, -GOOGLE_CLIENT_SUFFIX.length);
  return `com.googleusercontent.apps.${bare}`;
}

const appEnv =
  (process.env.EXPO_PUBLIC_APP_ENV as
    | 'development'
    | 'staging'
    | 'production'
    | undefined) ?? 'development';

loadProjectEnvFiles(process.cwd(), appEnv);

const googleWebClientId =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() ?? '';
const googleIosUrlScheme = googleIosUrlSchemeFromWebClientId(googleWebClientId);
const easProjectId =
  process.env.EAS_PROJECT_ID?.trim() ?? '5a978c91-bd90-4ac7-ab9d-8b01b81b82bd';

const config: ExpoConfig = {
  name: 'Schengen Visa Mobile',
  slug: 'schengen-visa-mobile',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'schengenvisa',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.schengenvisa.mobile',
    ...(appEnv === 'development'
      ? {
          infoPlist: {
            /** Allow HTTP to LAN IP (e.g. http://192.168.x.x:8000) during local dev. */
            NSAppTransportSecurity: {
              NSAllowsLocalNetworking: true,
            },
          },
        }
      : {}),
  },
  android: {
    package: 'com.schengenvisa.mobile',
    /** Helps the root activity resize with IME; auth modal also uses keyboard listeners. */
    softwareKeyboardLayoutMode: 'resize',
  },
  web: {
    bundler: 'metro',
    output: 'single',
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-dev-client',
    [
      'expo-build-properties',
      {
        android: {
          usesCleartextTraffic: appEnv === 'development',
        },
      },
    ],
    ...(googleIosUrlScheme
      ? ([
          [
            '@react-native-google-signin/google-signin',
            googleIosUrlScheme ? { iosUrlScheme: googleIosUrlScheme } : {},
          ],
        ] as [string, { iosUrlScheme: string }][])
      : []),
    [
      'expo-image-picker',
      {
        photosPermission:
          'Allow $(PRODUCT_NAME) to access your photos to upload documents.',
        cameraPermission:
          'Allow $(PRODUCT_NAME) to use the camera for document capture.',
      },
    ],
    [
      'expo-notifications',
      {
        color: '#ffffff',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    appEnv,
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
    apiAuthSignInPath: process.env.EXPO_PUBLIC_API_AUTH_SIGN_IN_PATH ?? '',
    apiAuthSignUpPath: process.env.EXPO_PUBLIC_API_AUTH_SIGN_UP_PATH ?? '',
    apiAuthVerifyOtpPath:
      process.env.EXPO_PUBLIC_API_AUTH_VERIFY_OTP_PATH ?? '',
    apiAuthResendOtpPath:
      process.env.EXPO_PUBLIC_API_AUTH_RESEND_OTP_PATH ?? '',
    apiAuthForgotPasswordPath:
      process.env.EXPO_PUBLIC_API_AUTH_FORGOT_PASSWORD_PATH ?? '',
    apiAuthVerifyResetOtpPath:
      process.env.EXPO_PUBLIC_API_AUTH_VERIFY_RESET_OTP_PATH ?? '',
    apiAuthResetPasswordPath:
      process.env.EXPO_PUBLIC_API_AUTH_RESET_PASSWORD_PATH ?? '',
    apiAuthGoogleLoginPath:
      process.env.EXPO_PUBLIC_API_AUTH_GOOGLE_LOGIN_PATH ?? '',
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
    googleAndroidClientId:
      process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
    eas: { projectId: easProjectId },
  },
};

export default config;
