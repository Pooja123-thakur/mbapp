import { create } from 'zustand';

import { refreshSession as refreshAuthSession } from '@/auth/services/refreshSession';
import { clearTokens, getAccessToken } from '@/auth/services/tokenService';

type AuthSessionState = {
  accessToken: string | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  syncAccessToken: () => Promise<string | null>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<string | null>;
};

export const useAuthSessionStore = create<AuthSessionState>((set, get) => ({
  accessToken: null,
  hydrated: false,

  hydrate: async () => {
    const token = await getAccessToken();
    set({ accessToken: token, hydrated: true });
  },

  syncAccessToken: async () => {
    const token = await getAccessToken();
    set({ accessToken: token });
    return token;
  },

  signOut: async () => {
    await clearTokens();
    set({ accessToken: null });
  },

  refreshSession: async () => {
    await refreshAuthSession();
    return get().syncAccessToken();
  },
}));

void useAuthSessionStore.getState().hydrate();
