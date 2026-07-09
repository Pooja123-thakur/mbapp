# Google Authentication Integration Guide (Expo SDK 54+, React Native 0.81)

This document is an internal engineering implementation guide for production-grade Google Authentication in Expo managed workflow with native modules.

Project baseline used for this guide:

- Expo SDK 54
- React Native 0.81
- Expo Router
- Expo Dev Client
- EAS Build
- New Architecture enabled
- Package: @react-native-google-signin/google-signin
- No Firebase
- Backend-issued app session tokens
- Android-first implementation

## 1) Architecture Overview

### Why native Google Sign-In was chosen

1. Native provider UI and platform account integration are better than web popup fallback in mobile apps.
2. Token retrieval is consistent with backend token exchange architecture.
3. Native SDK behavior is more reliable for account selection and Play Services checks on Android.

### Why Expo Go does not work

1. Expo Go cannot load arbitrary native modules that are not bundled into Expo Go itself.
2. @react-native-google-signin/google-signin requires native code in the app binary.
3. Result: runtime errors such as missing RNGoogleSignin in Expo Go.

### Why Expo Dev Client is required

1. Dev Client is a custom binary that includes project native dependencies.
2. It enables iterative JS development while preserving native module support.
3. It reproduces production-native behavior better than Expo Go.

### Why EAS Build is required

1. Cloud builds provide deterministic Android signing and reproducible binaries.
2. Google OAuth Android credential validation depends on package name + SHA1 from signing cert.
3. Production troubleshooting becomes simpler when SHA1 source is known and stable.

### End-to-end auth flow

1. User taps Google sign-in button.
2. App lazy-loads Google native module and configures GoogleSignin with web client ID.
3. App opens native account chooser.
4. App obtains Google credential token from GoogleSignin.getTokens().
5. App posts credential to backend endpoint /api/auth/google-login.
6. Backend validates token against Google tokeninfo and audience checks.
7. Backend creates/fetches user and returns app access/refresh tokens.
8. App stores app tokens in SecureStore and navigates to authenticated routes.

### Backend token exchange architecture

1. Mobile sends credential string to backend (current mobile flow sends id_token from Google tokens API).
2. Backend owns trust boundary and verifies Google token validity, audience, expiry, and user claims.
3. Backend mints app-specific JWT/refresh tokens for downstream APIs.
4. Client never mints or verifies app session tokens itself.

## 2) Package Installation

Install dependencies:

```bash
npx expo install @react-native-google-signin/google-signin expo-dev-client expo-build-properties
```

Optional refresh baseline:

```bash
npm install
```

EAS CLI setup:

```bash
npm install -g eas-cli
eas login
eas init
```

Create dev client build (Android):

```bash
eas build --profile development --platform android
```

Run Metro with dev client:

```bash
npm run dev
# or
npx expo start --dev-client --clear
```

## 3) Expo Configuration

### app.config.ts requirements

Required implementation points:

1. Enable New Architecture.
2. Set stable Android package name (must match Google Cloud OAuth Android client package).
3. Load env files before returning Expo config.
4. Register Google Sign-In plugin for iOS URL scheme when available.
5. Inject runtime config under extra for safe runtime reads.

Current project uses:

- newArchEnabled: true
- android.package: com.schengenvisa.mobile
- environment loader with dotenv in app.config.ts
- plugin stack including expo-dev-client and @react-native-google-signin/google-signin

Example pattern:

```ts
const config: ExpoConfig = {
  newArchEnabled: true,
  android: {
    package: 'com.schengenvisa.mobile',
  },
  plugins: [
    'expo-dev-client',
    [
      'expo-build-properties',
      { android: { usesCleartextTraffic: appEnv === 'development' } },
    ],
    ['@react-native-google-signin/google-signin', { iosUrlScheme }],
  ],
  extra: {
    appEnv,
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
    apiAuthGoogleLoginPath:
      process.env.EXPO_PUBLIC_API_AUTH_GOOGLE_LOGIN_PATH ?? '',
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  },
};
```

### eas.json profile model

Use profile env only for selecting application environment, not for hardcoded production credentials.

Current pattern:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "env": { "EXPO_PUBLIC_APP_ENV": "development" }
    },
    "staging": {
      "env": { "EXPO_PUBLIC_APP_ENV": "staging" }
    },
    "production": {
      "env": { "EXPO_PUBLIC_APP_ENV": "production" }
    }
  }
}
```

### Environment variables

Required keys:

- EXPO_PUBLIC_APP_ENV
- EXPO_PUBLIC_API_BASE_URL
- EXPO_PUBLIC_API_AUTH_GOOGLE_LOGIN_PATH
- EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
- EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID (reference/config parity)
- EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID (if iOS)
- EAS_PROJECT_ID (recommended in CI/EAS env)

## 4) Google Cloud Console Setup

### OAuth consent screen

1. Configure app identity, support email, and scopes.
2. Publish app to appropriate user type for your org/testing needs.

### Web OAuth client

1. Create Web application OAuth client.
2. Use this client ID as EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.
3. This value is used by GoogleSignin.configure.

### Android OAuth client

1. Create Android OAuth client in same Google Cloud project.
2. Set package name exactly to app config Android package.
3. Add SHA1 fingerprints for all signing contexts used by your app.

### SHA1 setup

You typically need at least:

1. Local debug keystore SHA1 (for local native run/debug client variations).
2. EAS development build signing SHA1.
3. EAS production signing SHA1.

### EAS keystore SHA1

Retrieve with EAS credentials flows and register in Android OAuth client.
Without correct SHA1, Google sign-in fails with status code 10 / DEVELOPER_ERROR.

### Common mistakes

1. Web client ID and Android client ID from different Google Cloud projects.
2. Package name mismatch (case-sensitive).
3. Missing EAS SHA1 while only debug SHA1 is configured.
4. Expecting Expo Go to support native Google Sign-In.
5. Using wrong backend validation parameter (access_token vs id_token mismatch).

### DEVELOPER_ERROR root cause

DEVELOPER_ERROR usually means Google cannot map package name + signing cert + OAuth client configuration.
Fix by aligning:

1. Android package name in app config.
2. SHA1 fingerprints in Google Cloud Android OAuth client.
3. Client IDs from the same Google Cloud project.

## 5) EAS Credentials Workflow

### How EAS signing works

1. EAS cloud build signs binaries with EAS-managed or uploaded keystore.
2. Signature certificate fingerprint (SHA1) is different from local debug keystore.
3. Google OAuth validation uses signed binary certificate fingerprint.

### Retrieve SHA1

Use EAS credentials commands and dashboard flows for Android keystore details.
Example command path:

```bash
eas credentials -p android
```

### Local debug SHA1 vs EAS SHA1

1. Local debug SHA1 only covers locally signed binaries.
2. EAS development build SHA1 covers cloud-built dev client.
3. EAS production SHA1 covers store/release artifacts.
4. Register every SHA1 that can sign binaries used for Google auth.

### Why cloud builds matter

1. Team-wide deterministic signing.
2. Predictable OAuth behavior across machines.
3. Reproducible incidents and easier support.

## 6) React Native Implementation

### Lazy loading strategy

Do not import Google Sign-In module at top-level in shared startup path.
Use dynamic import inside a dedicated loader function.

Current loader pattern:

```ts
type GoogleSignInModule =
  typeof import('@react-native-google-signin/google-signin');
let cachedModule: GoogleSignInModule | null = null;

export async function loadGoogleSignIn(): Promise<GoogleSignInModule> {
  if (cachedModule) return cachedModule;
  const mod = await import('@react-native-google-signin/google-signin');
  cachedModule = mod;
  return mod;
}
```

### Preventing startup crashes

1. Avoid eager native module import in files that load during app startup.
2. Attempt module import only when auth flow initializes or button interaction occurs.
3. Catch import errors and surface controlled UI fallback.

### Deterministic initialization

State machine used in hook:

- idle
- loading
- ready
- error

This is superior to a single boolean because it preserves meaningful transitions and debugging context.

### Strict Mode considerations

React Strict Mode can re-run effects in development.
Implementation uses cancellation guard to avoid state updates after unmount/rerun.

### Why previous implementation failed

1. Eager import triggered native lookup before app could recover.
2. Synchronous native detection assumptions were wrong under New Architecture.
3. Boolean readiness flags hid transitional errors and race conditions.

### Final architecture decisions

1. Dynamic import loader with cache.
2. Init state machine in hook.
3. Defensive Play Services checks.
4. User-facing module fallback messaging.
5. Backend-controlled token verification and app session issuance.

## 7) Google Sign-In Hook (Production Baseline)

Reference implementation adapted from this project:

```ts
type InitStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useGoogleSignIn() {
  const googleLogin = useAuthGoogleLogin();
  const { webClientId } = resolveGoogleAuthConfig();
  const isConfigured = isGoogleSignInConfigured();
  const [initStatus, setInitStatus] = useState<InitStatus>('idle');
  const [moduleError, setModuleError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConfigured || !webClientId) return;
    let cancelled = false;
    setInitStatus('loading');

    (async () => {
      try {
        const { GoogleSignin } = await loadGoogleSignIn();
        if (cancelled) return;
        GoogleSignin.configure({ webClientId });
        setInitStatus('ready');
        setModuleError(null);
      } catch (error) {
        if (cancelled) return;
        setModuleError(
          error instanceof Error
            ? error.message
            : 'Failed to init Google Sign-In',
        );
        setInitStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isConfigured, webClientId]);

  const signInWithGoogle = useCallback(async () => {
    if (!isConfigured || !webClientId) {
      toast.error('Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID and rebuild the app.');
      return;
    }
    if (initStatus !== 'ready') {
      toast.error(
        initStatus === 'error'
          ? 'Google Sign-In failed to initialize. Rebuild the dev client.'
          : 'Google Sign-In is still initializing. Try again in a moment.',
      );
      return;
    }

    const { GoogleSignin } = await loadGoogleSignIn();

    if (Platform.OS === 'android') {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
    }

    if (GoogleSignin.hasPreviousSignIn()) {
      try {
        await GoogleSignin.signOut();
      } catch {
        // best effort
      }
    }

    const response = await GoogleSignin.signIn();
    if (response.type !== 'success') return;

    const { idToken } = await GoogleSignin.getTokens();
    if (!idToken) {
      toast.error('Google sign-in did not return an ID token.');
      return;
    }

    const result = await googleLogin.mutateAsync(idToken);
    if (!result.tokens) {
      toast.error('Google sign-in succeeded but no session was returned.');
      return;
    }

    toast.success('Signed in with Google successfully.');
  }, [googleLogin, initStatus, isConfigured, webClientId]);

  return {
    signInWithGoogle,
    isGoogleLoading: googleLogin.isPending,
    isModuleReady: initStatus === 'ready',
    moduleError,
  };
}
```

Why this shape is production-safe:

1. Native dependency is isolated behind lazy loader.
2. Init is explicit and debuggable.
3. UX distinguishes not-configured, not-ready, and runtime failure states.
4. Auth completion is backend-centric and token persistence remains centralized.

## 8) UI Integration

### Button state handling

1. Disable Google button when form submit is pending, module not ready, or Google mutation pending.
2. Show spinner and busy label during Google mutation.

Example:

```tsx
<SocialGoogleButton
  onPress={() => void signInWithGoogle()}
  disabled={isGoogleLoading || formBusy || !isModuleReady}
  loading={isGoogleLoading}
  label={isGoogleLoading ? 'Signing in...' : 'Continue with Google'}
/>
```

### Error handling and fallbacks

1. If module failed init, render disabled button and actionable text.
2. Explain rebuild action to developer/tester.
3. Keep app stable even if native module is absent.

### Toast behavior

Use success/info/error toasts for:

1. Google sign-in success.
2. Email-password sign-in success.
3. Create account success or OTP-required transitions.
4. API and initialization failures.

## 9) Build + Run Workflow

### Local development (JS-only changes)

```bash
npm run dev
# or
npm run start:clear
```

### Native dependency or plugin changes

Any change to native modules, app config plugin graph, or Android package/signing context requires rebuild.

Rebuild flow:

```bash
eas build --profile development --platform android
```

Then run:

```bash
npx expo start --dev-client --clear
```

### Local native run alternative

```bash
npx expo prebuild --clean
npm run android
```

### Rebuild requirements summary

Rebuild required when changing:

1. package.json native dependency list.
2. app.config.ts plugins affecting native projects.
3. Android package/signing identifiers.
4. Expo SDK upgrade with native ABI changes.

## 10) Troubleshooting (Detailed)

### RNGoogleSignin could not be found

Cause:

- App binary does not include module (Expo Go or stale dev client).

Fix:

1. Build a fresh dev client via EAS.
2. Reinstall built APK on device.
3. Restart Metro with clear cache.

### Button disabled unexpectedly

Cause:

- isModuleReady false or formBusy true or mutation pending.

Fix:

1. Check init logs for loading/error states.
2. Check moduleError surfaced by hook/UI.
3. Verify EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID exists.

### moduleReady remains false

Cause:

- configure/import failed.

Fix:

1. Verify env value loaded into expo extra.
2. Ensure dev client binary includes plugin/native module.
3. Confirm dynamic import path not tree-shaken away by accidental refactor.

### DEVELOPER_ERROR / code 10

Cause:

- SHA1/package mismatch in Google Cloud OAuth Android client.

Fix:

1. Confirm android package in app config equals OAuth client package.
2. Add EAS signing SHA1 to Google Cloud Android OAuth client.
3. Ensure web and android clients belong to same project.

### SHA1 mismatch symptoms

1. Sign-in sheet may appear but completion fails immediately.
2. Reproducible only on one build type (local vs EAS) due different cert.

### Expo Go limitations

Native Google Sign-In is unsupported in Expo Go. Use dev client only.

### Native rebuild requirements

If you changed native dependencies or plugins and behavior did not change after reload, rebuild binary.

### Windows path length issues

Long path + nested node_modules can break gradle/npm tooling.
Mitigations:

1. Enable long paths in Windows policy/registry.
2. Keep repo path shorter when possible.
3. Avoid very deep workspace nesting.

### New Architecture issues

Synchronous TurboModule registry checks can return misleading results in JSI contexts.
Do not use bridge-only checks as readiness source.
Prefer direct dynamic import with explicit error handling.

### Reanimated/worklets requirements

Ensure babel plugin ordering includes react-native-reanimated/plugin and restart Metro after changes.
If worklets package integration changes, rebuild as needed.

### Android SDK path issues

If Android build fails locally, verify Android SDK and local.properties setup.
For EAS cloud builds this is managed, but local runs still depend on host tooling.

### Dynamic import pitfalls

1. Top-level direct import reintroduces startup crash risk.
2. Loader should cache module to avoid repeated expensive import.
3. Catch and map import failures to user-facing fallback.

### Strict Mode effect reruns

Development-only double invoke can trigger duplicate init attempts.
Use cancellation guards and idempotent configure calls.

## 11) Lessons Learned / Engineering Notes

1. Architectural mistake #1: eager importing native auth module in startup code path.
2. Architectural mistake #2: relying on simple boolean readiness that merged loading/error/no-config states.
3. Architectural mistake #3: trusting synchronous native detection abstraction under New Architecture.
4. Deterministic init flow (idle -> loading -> ready/error) made logs and UX actionable.
5. Clear ownership boundary (backend validates Google token and issues app token) reduced client-side auth complexity.
6. Expo managed workflow remains viable for native auth when dev client + EAS workflow is treated as first-class.

## 12) Reusable Checklists

### Setup checklist

1. Install native packages and expo-dev-client.
2. Configure app.config.ts with package name, plugin list, env loader.
3. Add EXPO_PUBLIC vars for API and Google clients.
4. Configure Google Cloud consent screen.
5. Create web OAuth client and android OAuth client.
6. Register SHA1 fingerprints for signing contexts.
7. Build dev client with EAS and install on test device.

### Pre-release checklist

1. Verify Google sign-in on production-signed artifact.
2. Confirm backend audience validation passes.
3. Validate account chooser behavior.
4. Validate toast/error UX for failure modes.
5. Confirm no hardcoded credentials in eas.json/app config.
6. Verify release profile env values exist in EAS environment.

### Debugging checklist

1. Confirm running in dev client, not Expo Go.
2. Confirm app.config.ts env values loaded in runtime extra.
3. Confirm initStatus transitions and moduleError values.
4. Confirm Android package and SHA1 in Google Cloud.
5. Confirm backend tokeninfo parameter matches received token type.
6. Rebuild native binary after dependency/plugin changes.

## Implementation File References (This Project)

- Google hook: src/features/auth/hooks/useGoogleSignIn.ts
- Lazy loader: src/features/auth/utils/googleSignInLoader.ts
- Google button UI: src/components/ui/social-google-button.tsx
- Auth Google section: src/features/auth/components/google-sign-in-section.tsx
- Auth API mutation layer: src/features/auth/hooks/useAuthApiMutations.ts
- Auth API service: src/features/auth/services/authApi.ts
- Env schema: src/config/env/schema.ts
- Env runtime accessor: src/config/env/index.ts
- Expo config: app.config.ts
- EAS profiles: eas.json
