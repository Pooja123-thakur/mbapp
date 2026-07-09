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
import type { TravelPurpose } from '@/features/onboarding/types/visaDetails';

/** Client-side visa application draft — mirrors web `visaFormData` + booking selections. */
export type VisaApplicationDraft = {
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
  appointment: AppointmentBooking | null;
  travellers: Traveller[];
  services: TravelServiceSelection;
};

export type VisaDraftMissingField =
  | 'destination'
  | 'passport'
  | 'residence'
  | 'purpose';
