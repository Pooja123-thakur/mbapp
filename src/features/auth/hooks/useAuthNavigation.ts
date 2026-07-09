import { useRouter } from 'expo-router';

import { useAuthModalStore } from '@/features/auth/stores/authModalStore';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { resetOnboardingProgress } from '@/features/onboarding/utils/resetOnboardingSession';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';

export function useAuthNavigation() {
  const router = useRouter();

  return {
    /**
     * After a successful sign-in / sign-up. Honors `stayOnScreen` from the auth
     * modal store (e.g. profile tab); otherwise lands on Dashboard.
     */
    completeAuthSuccess: () => {
      const stayOnScreen = useAuthModalStore.getState().consumeStayOnScreen();
      if (stayOnScreen) {
        return;
      }
      router.replace('/(tabs)/dashboard');
    },
    /** Main app home for signed-in users (Dashboard tab). */
    goToHome: () => {
      router.replace('/(tabs)/dashboard');
    },
    goToGetStarted: () => {
      router.replace('/');
    },
    /** Guest / new visa flow — does not require sign-in. */
    goToOnboarding: () => {
      resetOnboardingProgress();
      useSlotBookingStore.getState().clearBooking();
      useOnboardingStore.getState().beginOnboarding();
      router.push('/onboarding/smart-gate');
    },
    finishOnboarding: () => {
      useOnboardingStore.getState().completeOnboarding();
      router.replace('/(tabs)/home');
    },
  };
}
