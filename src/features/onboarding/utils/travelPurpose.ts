import type {
  TravelPurpose,
  VisaCategory,
} from '@/features/onboarding/types/visaDetails';

const PURPOSE_TO_CATEGORY: Record<TravelPurpose, VisaCategory> = {
  tourism: 'tourist',
  business: 'business',
  study: 'student',
  transit: 'transit',
};

export function resolveVisaCategory(
  purpose: TravelPurpose | null | undefined,
): VisaCategory {
  if (!purpose) {
    return 'tourist';
  }

  return PURPOSE_TO_CATEGORY[purpose];
}

/** Country guide content (Why Visit, attractions) — web defaults to tourist when category is unset. */
export function resolveVisaGuideContentCategory(
  purpose: TravelPurpose | null | undefined,
): VisaCategory {
  return resolveVisaCategory(purpose);
}
