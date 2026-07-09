export type AttractionDetails = {
  displayTitle: string;
  subtitle: string;
  description: string;
  imageUrl: string | null;
  icon: string | null;
};

/**
 * Mirrors web `getAttractionDetails` when `image_url` is provided from the API.
 */
export function getAttractionDetails(
  title: string,
  tip: string,
  imageUrl?: string | null,
  icon?: string | null,
): AttractionDetails {
  if (imageUrl) {
    const parts = title.split(/\s*[,–—]\s*/);

    return {
      displayTitle: parts[0]?.trim() || title,
      subtitle: parts[1]?.trim() || '',
      description: tip,
      imageUrl,
      icon: null,
    };
  }

  return {
    displayTitle: title,
    subtitle: '',
    description: tip,
    imageUrl: null,
    icon: icon?.trim() || null,
  };
}
