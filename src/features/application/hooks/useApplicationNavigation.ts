import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { getApplicationResumePath } from '@/features/application/store/applicationFormStore';

export function useApplicationNavigation() {
  const router = useRouter();

  const openApplicationFlow = useCallback(() => {
    router.push(getApplicationResumePath());
  }, [router]);

  const exitToHome = useCallback(() => {
    router.replace('/(tabs)/dashboard');
  }, [router]);

  return {
    openApplicationFlow,
    exitToHome,
  };
}
