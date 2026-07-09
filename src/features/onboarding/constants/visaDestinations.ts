import { resolveDestinationImage } from '@/features/onboarding/constants/visaDestinationImages';
import type {
  VisaDestinationOption,
  VisaDestinationOptionWithImage,
} from '@/features/onboarding/types/visaDestination';

/** Hardcoded destinations for the carousel (API integration disabled for now). */
export const VISA_DESTINATION_OPTIONS: VisaDestinationOption[] = [
  {
    id: 'norway',
    country: { name: 'Norway', alpha2: 'NO' },
  },
  {
    id: 'germany',
    country: { name: 'Germany', alpha2: 'DE' },
  },
  {
    id: 'france',
    country: { name: 'France', alpha2: 'FR' },
  },
];

export function getVisaDestinationsWithImages(): VisaDestinationOptionWithImage[] {
  return VISA_DESTINATION_OPTIONS.map((destination) => ({
    ...destination,
    image: resolveDestinationImage(destination.id),
  }));
}
