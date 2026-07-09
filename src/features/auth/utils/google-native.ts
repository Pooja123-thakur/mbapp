import { requireOptionalNativeModule } from 'expo-modules-core';

/** Native Google Sign-In module (requires dev/production build with the package linked). */
export function isGoogleSignInNativeAvailable(): boolean {
  try {
    return requireOptionalNativeModule('RNGoogleSignin') != null;
  } catch {
    return false;
  }
}
