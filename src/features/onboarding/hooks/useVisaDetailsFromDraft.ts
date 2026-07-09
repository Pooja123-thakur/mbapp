import { useMemo } from 'react';

import { useVisaApplicationDraft } from '@/features/onboarding/hooks/useVisaApplicationDraft';
import { useVisaDetails } from '@/features/onboarding/hooks/useVisaDetails';
import type { Country } from '@/features/onboarding/types/country';
import type { VisaApplicationDraft } from '@/features/onboarding/types/visaApplicationDraft';
import {
  resolveVisaDraftApiContext,
  type VisaDraftApiContext,
} from '@/features/onboarding/utils/resolveVisaDraftApiContext';

type UseVisaDetailsFromDraftOptions = {
  /** Active destination tab (e.g. multi-country visa guide). */
  destinationCountry?: Country | null;
  enabled?: boolean;
};

export function useVisaDetailsFromDraft(
  options?: UseVisaDetailsFromDraftOptions,
) {
  const draft = useVisaApplicationDraft();

  const apiContext = useMemo(
    () => resolveVisaDraftApiContext(draft, options?.destinationCountry),
    [draft, options?.destinationCountry],
  );

  const visaDetails = useVisaDetails({
    destinationCountry: apiContext.destinationCountry,
    originCountry: apiContext.originCountry,
    residenceCountry: apiContext.residenceCountry,
    visaCategory: apiContext.visaCategory,
    visaContentCategory: apiContext.visaContentCategory,
    enabled: (options?.enabled ?? true) && apiContext.canFetchVisaDetails,
  });

  return {
    draft,
    apiContext,
    ...visaDetails,
  };
}

export type { VisaApplicationDraft, VisaDraftApiContext };
