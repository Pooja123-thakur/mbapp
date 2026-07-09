import type { ImageSourcePropType } from 'react-native';

import { SLOT_SEARCH_PRICE } from '@/features/onboarding/constants/travelServices';
import { resolveDestinationImage } from '@/features/onboarding/constants/visaDestinationImages';

export type EntryRequirementIconId =
  | 'visa-free'
  | 'visa-required'
  | 'e-visa'
  | 'transit'
  | 'visa-on-arrival';

export type EntryRequirement = {
  id: string;
  label: string;
  iconId: EntryRequirementIconId;
};

export type RecommendedDestination = {
  id: string;
  name: string;
  alpha2: string;
  imageKey: string;
  image: ImageSourcePropType;
  slotLabel: string;
  processingDays: number;
  validateDays: number;
  visaType: string;
  startingPriceUsd: number;
};

const EXPLORE_DESTINATION_STARTING_PRICE_USD = SLOT_SEARCH_PRICE;

export const ENTRY_REQUIREMENTS: EntryRequirement[] = [
  { id: 'visa-free', label: 'Visa Free', iconId: 'visa-free' },
  { id: 'visa-required', label: 'Visa Required', iconId: 'visa-required' },
  { id: 'e-visa', label: 'E-visa', iconId: 'e-visa' },
  { id: 'transit', label: 'Transit Visa', iconId: 'transit' },
  {
    id: 'visa-on-arrival',
    label: 'Visa on Arrival',
    iconId: 'visa-on-arrival',
  },
];

export const RECOMMENDED_DESTINATIONS: RecommendedDestination[] = [
  {
    id: 'france',
    name: 'France',
    alpha2: 'FR',
    imageKey: 'france',
    image: resolveDestinationImage('france'),
    slotLabel: 'Earliest (Apr 21)',
    processingDays: 10,
    validateDays: 90,
    visaType: 'Paid Visa',
    startingPriceUsd: EXPLORE_DESTINATION_STARTING_PRICE_USD,
  },
  {
    id: 'germany',
    name: 'Germany',
    alpha2: 'DE',
    imageKey: 'germany',
    image: resolveDestinationImage('germany'),
    slotLabel: 'Earliest (May 3)',
    processingDays: 12,
    validateDays: 90,
    visaType: 'Paid Visa',
    startingPriceUsd: EXPLORE_DESTINATION_STARTING_PRICE_USD,
  },
  {
    id: 'norway',
    name: 'Norway',
    alpha2: 'NO',
    imageKey: 'norway',
    image: resolveDestinationImage('norway'),
    slotLabel: 'Earliest (Apr 28)',
    processingDays: 14,
    validateDays: 90,
    visaType: 'Paid Visa',
    startingPriceUsd: EXPLORE_DESTINATION_STARTING_PRICE_USD,
  },
];

/** Explore header background SVG design size (375×279). */
export const EXPLORE_HEADER_BG_WIDTH = 375;
export const EXPLORE_HEADER_BG_HEIGHT = 279;

export function resolveExploreHeaderBgHeight(
  screenWidth: number,
  safeAreaTop = 0,
) {
  return Math.round(
    (screenWidth / EXPLORE_HEADER_BG_WIDTH) * EXPLORE_HEADER_BG_HEIGHT +
      safeAreaTop,
  );
}

/** Destination card image height at the 390px-wide design baseline. */
export const EXPLORE_DESTINATION_CARD_IMAGE_HEIGHT = 206;
export const EXPLORE_DESTINATION_CARD_DESIGN_WIDTH = 390;

export function resolveExploreDestinationCardImageHeight(screenWidth: number) {
  return Math.round(
    (screenWidth / EXPLORE_DESTINATION_CARD_DESIGN_WIDTH) *
      EXPLORE_DESTINATION_CARD_IMAGE_HEIGHT,
  );
}
