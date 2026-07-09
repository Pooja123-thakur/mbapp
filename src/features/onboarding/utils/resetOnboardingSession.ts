import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';

/** Clears in-progress onboarding choices (countries, trip, profile) but keeps started/completed flags. */
export function resetOnboardingProgress() {
  useOnboardingStore.getState().resetOnboardingProgress();
  useVisaApplicationStore.getState().resetVisaApplication();
}

/** Clears all onboarding + visa application state (e.g. leaving onboarding entirely). */
export function resetOnboardingSession() {
  useOnboardingStore.getState().resetOnboarding();
  useVisaApplicationStore.getState().resetVisaApplication();
}
