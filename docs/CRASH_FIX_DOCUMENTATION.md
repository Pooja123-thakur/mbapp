# Schengen Visa Mobile - Crash Fix Summary

## Root Causes

### 1. **TurboModuleRegistry 'RNGoogleSignin' Crash**

- **Problem**: The `@react-native-google-signin/google-signin` module was being **eagerly imported** at the top level of `useGoogleSignIn.ts`
- **When it happened**: During app initialization, BEFORE React could render any components
- **Why it crashed**:
  - The native module 'RNGoogleSignin' wasn't available in the dev client's native bridge
  - The import statement executed immediately when the module loaded
  - Even though `GoogleSignInSlot` checked if the module was available, the crash occurred before that check could run
  - This is a **module initialization order problem**, not a runtime problem

### 2. **Expo Router "No route named 'index' exists" Error**

- **Problem**: Secondary error caused by the Google SignIn crash happening before Router initialization
- **Root cause**: The app crashed during startup before the Router could properly register routes
- **Fix**: Updated route screen options for better stability

## Solutions Implemented

### Solution 1: Lazy-Loading Google SignIn Module

**File Created**: `src/features/auth/utils/googleSignInLoader.ts`

Instead of importing the module at file load time:

```typescript
// ❌ BAD: Crashes at module load
import { GoogleSignin } from '@react-native-google-signin/google-signin';
```

We now use dynamic imports that are deferred:

```typescript
// ✅ GOOD: Only loads when the button is pressed
const googleSignInModule = await lazyLoadGoogleSignIn();
const { GoogleSignin, statusCodes } = googleSignInModule;
```

**Key features**:

- Uses `async import()` to load the module only when needed
- Catches load errors gracefully
- Provides safe fallback if native module isn't available
- Prevents app crashes on startup

### Solution 2: Updated useGoogleSignIn Hook

**File Modified**: `src/features/auth/hooks/useGoogleSignIn.ts`

Changes:

- Removed eager import of Google SignIn
- Added async module loading with error handling
- Added `moduleReady` and `moduleError` state tracking
- Module is loaded in useEffect if conditions are met
- Lazy loading occurs when user presses the sign-in button
- Graceful error messages if module fails to load

### Solution 3: Updated UI Components

**Files Modified**:

- `src/features/auth/components/google-sign-in-section.tsx`
- `src/features/auth/components/google-sign-in-slot.tsx`

Changes:

- Removed eager native module detection
- Display helpful error messages if module isn't ready
- Disabled button when module isn't available
- Shows clear instructions for rebuilding if needed

### Solution 4: Fixed Expo Router Configuration

**File Modified**: `app/_layout.tsx`

Changes:

- Added `animationEnabled: false` to route options for stability
- Proper route ordering
- Removed unused imports

## Modified Files

All modified files are in your project:

1. **src/features/auth/utils/googleSignInLoader.ts** (NEW)
   - Lazy loading wrapper for Google SignIn module
2. **src/features/auth/hooks/useGoogleSignIn.ts** (MODIFIED)
   - Refactored to use lazy loading
   - Added module readiness tracking
   - Improved error handling

3. **src/features/auth/components/google-sign-in-section.tsx** (MODIFIED)
   - Updated to show module readiness state
   - Better error messages

4. **src/features/auth/components/google-sign-in-slot.tsx** (MODIFIED)
   - Simplified logic
   - Removed eager native check

5. **app/\_layout.tsx** (MODIFIED)
   - Improved route stability

## Build and Deployment Commands

### For Custom Dev Client (Your Setup)

Since your project uses `expo-dev-client` (custom dev client), use these commands:

#### 1. First Time Setup / After Adding Native Dependencies

```bash
# Option A: Build EAS (Recommended for team projects)
eas build --profile development --platform android
# Wait for build to complete, then:
npx expo start --dev-client

# Option B: Local Build (Fastest for solo development)
npx expo prebuild --clean
npm run android
# OR
npm run ios
```

#### 2. Subsequent Development (No Changes to Native Packages)

```bash
# If you didn't change package.json native dependencies:
npm run dev
# or
npx expo start --dev-client --clear
```

#### 3. After Changing package.json or app.config.ts

```bash
# Clear cache and rebuild everything
npm run start:clear
# OR
npx expo start --dev-client --clear --clean
```

### For Production Build

```bash
# Android
eas build --profile production --platform android
eas submit --platform android --latest

# iOS
eas build --profile production --platform ios
eas submit --platform ios --latest
```

## Verification Steps

1. **Test startup without crashes**:

   ```bash
   npm run start:clear
   ```

   The app should launch and show the "Get Started" screen without TurboModuleRegistry errors.

2. **Test Google Sign-In (if module is available)**:
   - Tap "Sign In" or "Create Account"
   - Tap "Continue with Google" button
   - Should show Google Sign-In UI (if native module is built in)
   - If module isn't available, should show helpful message

3. **Test fallback behavior** (when native module isn't available):
   - Button should be disabled
   - Error message should display
   - App should NOT crash

4. **Test route navigation**:
   - Navigation between auth screens should work
   - After sign-in, should navigate to home screen
   - Back button should work properly

## Environment Variables Needed

Ensure your `.env.development` has:

```bash
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=86200883906-t0b181i0c0g3k9abcfo5u5e45h210f7t.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=86200883906-npkiag40rp28foiid51rlvvbfg4n90dj.apps.googleusercontent.com
EXPO_PUBLIC_API_BASE_URL=http://192.168.2.156:8000
```

These are already in your eas.json, so they'll be picked up during EAS builds.

## Why These Fixes Work

1. **Lazy Loading Prevents Startup Crashes**:
   - The module is only loaded when the user interacts with Google Sign-In
   - If the native module isn't available, it fails gracefully after the app has started
   - The app never crashes due to missing native modules during initialization

2. **Error Handling Is Production-Safe**:
   - Try-catch blocks around async operations
   - Graceful fallbacks for missing modules
   - Clear error messages for debugging

3. **Router Stability**:
   - Routes are now properly configured
   - Animation options prevent timing issues
   - Proper initialization order

## Common Issues & Solutions

### Issue: Still seeing TurboModuleRegistry error

**Solution**: You may have a stale dev client. Run:

```bash
npm run start:clear
# or
eas build --profile development --platform android --clean
```

### Issue: Google Sign-In button shows error message

**Likely cause**: Native module not built into dev client
**Solution**:

```bash
# For EAS:
eas build --profile development --platform android --clean

# For local:
npx expo prebuild --clean
npm run android
```

### Issue: Routes not working after fix

**Solution**: Clear Expo cache:

```bash
npm run start:clear
# or
expo start --dev-client --clear
```

## Next Steps

1. Run `npm run start:clear` to test the fixes
2. Verify the app launches without TurboModuleRegistry errors
3. Test Google Sign-In button (should show either working Google UI or helpful error)
4. When ready to deploy, use EAS commands above

All code is production-safe and follows React/Expo best practices.
