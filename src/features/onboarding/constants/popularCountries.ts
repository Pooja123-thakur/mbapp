/** Shown in the picker before the user searches. */
export const POPULAR_COUNTRY_CODES = [
  'DE',
  'ES',
  'CH',
  'IT',
  'PL',
  'FR',
] as const;

export const POPULAR_COUNTRY_LIMIT = 6;

export function getPopularCountries<T extends { alpha2: string }>(
  countries: T[],
): T[] {
  const byCode = new Map(countries.map((country) => [country.alpha2, country]));
  const popular: T[] = [];

  for (const code of POPULAR_COUNTRY_CODES) {
    if (popular.length >= POPULAR_COUNTRY_LIMIT) {
      break;
    }

    const country = byCode.get(code);
    if (country) {
      popular.push(country);
    }
  }

  return popular;
}
