import { useAuthSessionStore } from '@/auth/stores/authSessionStore';

export function useAuthSession() {
  const accessToken = useAuthSessionStore((s) => s.accessToken);
  const hydrated = useAuthSessionStore((s) => s.hydrated);
  const syncAccessToken = useAuthSessionStore((s) => s.syncAccessToken);
  const signOut = useAuthSessionStore((s) => s.signOut);
  const refreshSession = useAuthSessionStore((s) => s.refreshSession);

  return {
    accessToken,
    hydrated,
    isSignedIn: Boolean(accessToken),
    syncAccessToken,
    signOut,
    refreshSession,
  };
}
