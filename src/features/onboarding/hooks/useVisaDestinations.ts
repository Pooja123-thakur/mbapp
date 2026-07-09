import { useMemo } from 'react';

import { getVisaDestinationsWithImages } from '@/features/onboarding/constants/visaDestinations';
import type { VisaDestinationOptionWithImage } from '@/features/onboarding/types/visaDestination';

export function useVisaDestinations() {
  const destinations = useMemo(() => getVisaDestinationsWithImages(), []);

  return {
    destinations,
    isLoading: false,
    isError: false,
    errorMessage: null,
    refetch: async () => undefined,
  };
}

export function filterVisaDestinationsByQuery(
  destinations: VisaDestinationOptionWithImage[],
  query: string,
): VisaDestinationOptionWithImage[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return destinations;
  }

  return destinations.filter((destination) =>
    destination.country.name.toLowerCase().includes(normalized),
  );
}
