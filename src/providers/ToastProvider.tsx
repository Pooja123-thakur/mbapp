import { type ReactNode, useEffect } from 'react';
import Toast from 'react-native-toast-message';

import { dismissToast, TOAST_VISIBILITY_MS } from '@/components/ui/toast';
import { toastConfig } from '@/components/ui/toast-config';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

/**
 * Global toast for screens without the auth modal.
 * When an auth popup is open, toast is rendered inside `AuthModalHost` instead.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const authModalOpen = useAuthModalStore((s) => s.kind !== 'none');

  useEffect(() => {
    if (!authModalOpen) {
      dismissToast();
    }
  }, [authModalOpen]);

  return (
    <>
      {children}
      {!authModalOpen ? (
        <Toast
          key="app"
          config={toastConfig}
          position="top"
          topOffset={56}
          visibilityTime={TOAST_VISIBILITY_MS}
        />
      ) : null}
    </>
  );
}
