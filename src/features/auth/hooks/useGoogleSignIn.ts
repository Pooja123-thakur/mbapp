import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { toast } from '@/components/ui/toast';
import {
  isGoogleSignInConfigured,
  resolveGoogleAuthConfig,
} from '@/config/googleAuth';
import { useAuthGoogleLogin } from '@/features/auth/hooks/useAuthApiMutations';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';
import { loadGoogleSignIn } from '@/features/auth/utils/googleSignInLoader';

type InitStatus = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Native Google Sign-In hook.
 *
 * Initialization flow: idle → loading → ready | error
 *
 * The module is dynamically imported (never eagerly) to avoid startup crashes
 * if the native module is absent. On New Architecture the module IS available
 * after a dev-client rebuild; we just cannot detect it synchronously via
 * TurboModuleRegistry (it returns null on JSI-based modules), so we attempt
 * the import and let it fail naturally when unavailable.
 */
export function useGoogleSignIn() {
  const close = useAuthModalStore((s) => s.close);
  const { completeAuthSuccess } = useAuthNavigation();
  const { syncAccessToken } = useAuthSession();
  const googleLogin = useAuthGoogleLogin();
  const { webClientId } = resolveGoogleAuthConfig();
  const isConfigured = isGoogleSignInConfigured();
  const [initStatus, setInitStatus] = useState<InitStatus>('idle');
  const [moduleError, setModuleError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConfigured || !webClientId) {
      if (__DEV__) {
        console.warn('[GoogleSignIn] Skipping init: not configured', {
          isConfigured,
          webClientId,
        });
      }
      return;
    }

    let cancelled = false;
    setInitStatus('loading');

    (async () => {
      try {
        if (__DEV__) {
          console.info('[GoogleSignIn] Loading native module...');
        }

        const { GoogleSignin } = await loadGoogleSignIn();

        if (cancelled) return;

        GoogleSignin.configure({ webClientId });

        if (__DEV__) {
          console.info('[GoogleSignIn] Configured successfully.', {
            webClientId,
          });
        }

        setInitStatus('ready');
        setModuleError(null);
      } catch (error) {
        if (cancelled) return;

        const msg =
          error instanceof Error
            ? error.message
            : 'Failed to init Google Sign-In';

        if (__DEV__) {
          console.error('[GoogleSignIn] Init error:', error);
        }

        setModuleError(msg);
        setInitStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [webClientId, isConfigured]);

  const completeGoogleLogin = useCallback(
    async (credential: string) => {
      const result = await googleLogin.mutateAsync(credential);
      if (!result.tokens) {
        toast.error('Google sign-in succeeded but no session was returned.');
        return;
      }
      await syncAccessToken();
      close();
      toast.success('Signed in with Google successfully.');
      completeAuthSuccess();
    },
    [close, completeAuthSuccess, googleLogin, syncAccessToken],
  );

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

    try {
      const { GoogleSignin } = await loadGoogleSignIn();

      if (Platform.OS === 'android') {
        try {
          await GoogleSignin.hasPlayServices({
            showPlayServicesUpdateDialog: true,
          });
        } catch {
          toast.error('Google Play Services are required for sign-in.');
          return;
        }
      }

      // Always show account chooser on each tap.
      // Clearing local Google session avoids auto-signing with the previous account.
      if (GoogleSignin.hasPreviousSignIn()) {
        try {
          await GoogleSignin.signOut();
        } catch {
          // Continue; signIn below can still open account chooser.
        }
      }

      const response = await GoogleSignin.signIn();

      if (response.type !== 'success') {
        return;
      }

      const { idToken } = await GoogleSignin.getTokens();
      if (!idToken) {
        toast.error('Google sign-in did not return an ID token.');
        return;
      }

      await completeGoogleLogin(idToken);
    } catch (err: unknown) {
      // err.code may be a number (native Android) or string depending on library version
      const rawCode = (err as { code?: unknown })?.code;
      const code = rawCode != null ? String(rawCode) : undefined;
      const message = String((err as Error)?.message ?? '');

      if (__DEV__) {
        console.warn(
          '[GoogleSignIn] sign-in error — code:',
          rawCode,
          '| message:',
          message,
          '| full:',
          err,
        );
      }

      try {
        const { statusCodes } = await loadGoogleSignIn();
        if (code === String(statusCodes.SIGN_IN_CANCELLED)) return;
        if (code === String(statusCodes.IN_PROGRESS)) {
          toast.error('Google sign-in is already in progress.');
          return;
        }
        if (code === String(statusCodes.PLAY_SERVICES_NOT_AVAILABLE)) {
          toast.error('Google Play Services are not available.');
          return;
        }
      } catch {
        // ignore — statusCodes not reachable
      }

      if (code === '10' || message.includes('DEVELOPER_ERROR')) {
        toast.error(
          'Google configuration error: the app SHA-1 fingerprint is not registered in Google Cloud Console. ' +
            'Open Google Cloud Console → APIs & Services → Credentials → your Android OAuth client → add the EAS keystore SHA-1.',
        );
        return;
      }

      if (__DEV__) {
        console.warn('[GoogleSignIn] sign-in error:', err);
      }

      toast.error('Google sign-in failed. Try again or rebuild the app.');
    }
  }, [completeGoogleLogin, isConfigured, webClientId, initStatus]);

  return {
    signInWithGoogle,
    isGoogleConfigured: isConfigured,
    isGoogleLoading: googleLogin.isPending,
    isModuleReady: initStatus === 'ready',
    moduleError,
  };
}
