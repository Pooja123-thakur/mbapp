import type { ImageSourcePropType } from 'react-native';

/**
 * Destination carousel images (hardcoded).
 *
 * HOW TO UPDATE IMAGES:
 * 1. Add files under: assets/destinations/
 *    norway.jpg, germany.jpg, france.jpg
 * 2. Use 3:5 portrait (e.g. 1080×1800 px) so every card crops consistently.
 * 3. Uncomment the matching `require(...)` below.
 */
const PLACEHOLDER_IMAGE = require('../../../../assets/auth/hero-image.webp');

export const VISA_DESTINATION_IMAGE_SOURCES: Record<
  string,
  ImageSourcePropType
> = {
  norway: require('../../../../assets/destinations/norway.jpg'),
  germany: require('../../../../assets/destinations/germany.jpg'),
  france: require('../../../../assets/destinations/france.jpg'),
};

export function resolveDestinationImage(imageKey: string): ImageSourcePropType {
  return VISA_DESTINATION_IMAGE_SOURCES[imageKey] ?? PLACEHOLDER_IMAGE;
}
