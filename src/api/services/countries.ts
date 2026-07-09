import { apiClient } from '@/api/client';
import type { Country } from '@/features/onboarding/types/country';
import { normalizeAlpha2Code } from '@/features/onboarding/utils/countryFlag';

export type ListCountriesParams = {
  isSchengen?: boolean;
  limit?: number;
  offset?: number;
};

/**
 * Backend contract source:
 * GET /api/services/airports/countries?is_schengen=<bool>&limit=<int>&offset=<int>
 * Returns: Array<{ name: string; alpha2: string }>
 */
export async function listCountries(
  params: ListCountriesParams = {},
): Promise<Country[]> {
  const { isSchengen = false, limit = 500, offset = 0 } = params;

  const { data } = await apiClient.get<Country[]>(
    '/api/services/airports/countries',
    {
      params: {
        is_schengen: isSchengen,
        limit,
        offset,
      },
    },
  );

  return data
    .filter(
      (country) =>
        typeof country?.name === 'string' &&
        typeof country?.alpha2 === 'string',
    )
    .map((country) => ({
      name: country.name.trim(),
      alpha2: normalizeAlpha2Code(country.alpha2),
    }));
}
