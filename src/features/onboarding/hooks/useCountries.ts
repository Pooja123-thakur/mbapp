import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { listCountries } from '@/api/services';
import type { Country } from '@/features/onboarding/types/country';

const COUNTRIES_QUERY_KEY = ['app', 'onboarding', 'countries'] as const;

export function useCountries() {
  return useQuery({
    queryKey: COUNTRIES_QUERY_KEY,
    queryFn: () => listCountries({ limit: 500, offset: 0 }),
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: 1000 * 60 * 60 * 24,
    retry: 1,
  });
}

export function useFilteredCountries(
  countries: Country[] | undefined,
  query: string,
) {
  return useMemo(() => {
    const all = countries ?? [];
    const term = query.trim().toLowerCase();

    if (!term) {
      return all;
    }

    return all.filter((country) => {
      const name = country.name.toLowerCase();
      const alpha2 = country.alpha2.toLowerCase();
      return name.includes(term) || alpha2.includes(term);
    });
  }, [countries, query]);
}
