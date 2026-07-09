import type { ImageSourcePropType } from 'react-native';

import type { Country } from '@/features/onboarding/types/country';

export type VisaDestinationOption = {
  id: string;
  country: Country;
};

export type VisaDestinationOptionWithImage = VisaDestinationOption & {
  image: ImageSourcePropType;
};
