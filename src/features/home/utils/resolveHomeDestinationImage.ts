import type { ImageSourcePropType } from 'react-native';

import { resolveDestinationImage } from '@/features/onboarding/constants/visaDestinationImages';
import type { Country } from '@/features/onboarding/types/country';

const COUNTRY_IMAGE_KEYS: Record<string, string> = {
  FR: 'france',
  DE: 'germany',
  NO: 'norway',
  ES: 'france',
};

export function resolveHomeDestinationImage(
  country: Country,
): ImageSourcePropType {
  const imageKey =
    COUNTRY_IMAGE_KEYS[country.alpha2.toUpperCase()] ??
    country.name.trim().toLowerCase();

  return resolveDestinationImage(imageKey);
}
