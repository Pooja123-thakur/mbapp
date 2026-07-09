import type { Country } from '@/features/onboarding/types/country';
import type {
  VisaApplicationDraft,
  VisaDraftMissingField,
} from '@/features/onboarding/types/visaApplicationDraft';
import type { VisaCategory } from '@/features/onboarding/types/visaDetails';
import {
  resolveVisaCategory,
  resolveVisaGuideContentCategory,
} from '@/features/onboarding/utils/travelPurpose';

export type VisaDraftApiContext = {
  destinationCountry: Country | null;
  originCountry: Country | null;
  residenceCountry: Country | null;
  visaCategory: VisaCategory;
  visaContentCategory: VisaCategory;
  canFetchVisaDetails: boolean;
  missingForVisaDetails: VisaDraftMissingField[];
};

export function resolveVisaDraftApiContext(
  draft: VisaApplicationDraft,
  destinationOverride?: Country | null,
): VisaDraftApiContext {
  const destinationCountry =
    destinationOverride ?? draft.guideCountry ?? draft.destinationCountry;

  const originCountry = draft.passportCountries[0] ?? draft.residenceCountry;
  const visaCategory = resolveVisaCategory(draft.travelPurpose);
  const visaContentCategory = resolveVisaGuideContentCategory(
    draft.travelPurpose,
  );

  const missingForVisaDetails: VisaDraftMissingField[] = [];
  if (!destinationCountry?.name?.trim()) {
    missingForVisaDetails.push('destination');
  }
  if (draft.passportCountries.length === 0) {
    missingForVisaDetails.push('passport');
  }
  if (!draft.residenceCountry) {
    missingForVisaDetails.push('residence');
  }
  if (!draft.travelPurpose) {
    missingForVisaDetails.push('purpose');
  }

  return {
    destinationCountry,
    originCountry,
    residenceCountry: draft.residenceCountry,
    visaCategory,
    visaContentCategory,
    canFetchVisaDetails: Boolean(destinationCountry?.name?.trim()),
    missingForVisaDetails,
  };
}
