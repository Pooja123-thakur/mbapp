import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import type { VisaApplicationDraft } from '@/features/onboarding/types/visaApplicationDraft';
import { buildVisaApplicationDraft } from '@/features/onboarding/utils/buildVisaApplicationDraft';

const onboardingDraftSelector = (
  state: ReturnType<typeof useOnboardingStore.getState>,
) => ({
  flow: state.flow,
  passportCountries: state.passportCountries,
  residenceCountry: state.residenceCountry,
  travelPurpose: state.travelPurpose,
  destinationCountry: state.destinationCountry,
  guideCountry: state.guideCountry,
  tripType: state.tripType,
  travelStart: state.travelStart,
  travelEnd: state.travelEnd,
  schengenLegs: state.schengenLegs,
});

const applicationDraftSelector = (
  state: ReturnType<typeof useVisaApplicationStore.getState>,
) => ({
  appointment: state.appointment,
  travellers: state.travellers,
  services: state.services,
});

export function useVisaApplicationDraft(): VisaApplicationDraft {
  const onboardingSlice = useOnboardingStore(
    useShallow(onboardingDraftSelector),
  );
  const applicationSlice = useVisaApplicationStore(
    useShallow(applicationDraftSelector),
  );

  return useMemo(
    () => buildVisaApplicationDraft(onboardingSlice, applicationSlice),
    [applicationSlice, onboardingSlice],
  );
}
