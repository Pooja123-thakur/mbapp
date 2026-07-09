/**
 * Lazy-loads Google SignIn native module to prevent crashes on startup.
 *
 * NOTE: Do NOT attempt synchronous native module availability checks
 * (e.g. TurboModuleRegistry.getOptionalModule). On React Native New Architecture,
 * TurboModules use JSI and are not registered in the bridge registry, so that
 * check returns null even when the module IS linked. Always attempt the import
 * and handle failure in the catch block.
 */

type GoogleSignInModule =
  typeof import('@react-native-google-signin/google-signin');

let cachedModule: GoogleSignInModule | null = null;

export async function loadGoogleSignIn(): Promise<GoogleSignInModule> {
  if (cachedModule) {
    return cachedModule;
  }
  // Dynamic import defers module evaluation to after the JS bridge is ready.
  const mod = await import('@react-native-google-signin/google-signin');
  cachedModule = mod;
  return mod;
}
