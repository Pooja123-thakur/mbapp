import type {
  OnboardingFlow,
  OnboardingTripType,
  StoredSchengenLeg,
} from '@/features/onboarding/store/onboardingStore';
import type {
  AppointmentBooking,
  Traveller,
  TravelServiceSelection,
} from '@/features/onboarding/store/visaApplicationStore';
import type { Country } from '@/features/onboarding/types/country';
import type { VisaApplicationDraft } from '@/features/onboarding/types/visaApplicationDraft';
import type { TravelPurpose } from '@/features/onboarding/types/visaDetails';

export type OnboardingDraftSlice = {
  flow: OnboardingFlow | null;
  passportCountries: Country[];
  residenceCountry: Country | null;
  travelPurpose: TravelPurpose | null;
  destinationCountry: Country | null;
  guideCountry: Country | null;
  tripType: OnboardingTripType | null;
  travelStart: string | null;
  travelEnd: string | null;
  schengenLegs: StoredSchengenLeg[];
};

export type ApplicationDraftSlice = {
  appointment: AppointmentBooking | null;
  travellers: Traveller[];
  services: TravelServiceSelection;
};

export function buildVisaApplicationDraft(
  onboarding: OnboardingDraftSlice,
  application: ApplicationDraftSlice,
): VisaApplicationDraft {
  return {
    flow: onboarding.flow,
    passportCountries: onboarding.passportCountries,
    residenceCountry: onboarding.residenceCountry,
    travelPurpose: onboarding.travelPurpose,
    destinationCountry: onboarding.destinationCountry,
    guideCountry: onboarding.guideCountry,
    tripType: onboarding.tripType,
    travelStart: onboarding.travelStart,
    travelEnd: onboarding.travelEnd,
    schengenLegs: onboarding.schengenLegs,
    appointment: application.appointment,
    travellers: application.travellers,
    services: application.services,
  };
}

/** Payload shape aligned with web `visaFormData` for future create-application API. */
export function toVisaFormSnapshot(draft: VisaApplicationDraft) {
  return {
    flow: draft.flow,
    passportCountries: draft.passportCountries.map((country) => country.name),
    passportCountry: draft.passportCountries[0]?.name ?? null,
    residenceCountry: draft.residenceCountry?.name ?? null,
    destinationCountry: draft.destinationCountry?.name ?? null,
    guideCountry: draft.guideCountry?.name ?? null,
    travelPurpose: draft.travelPurpose,
    tripType: draft.tripType,
    travelStart: draft.travelStart,
    travelEnd: draft.travelEnd,
    schengenLegs: draft.schengenLegs.map((leg) => ({
      country: leg.country.name,
      travelStart: leg.travelStart,
      travelEnd: leg.travelEnd,
    })),
    appointment: draft.appointment,
    travellers: draft.travellers,
    services: draft.services,
  };
}
