import { apiClient } from '@/api/client';

export type TourPackage = {
  package_id: number;
  destination: string;
  tour_image_url?: string | null;
  main_image?: string | null;
  gallery_images?: string[] | null;
  price_per_person: number;
  duration_days: number;
  rating?: number | null;
  total_reviews?: number | null;
  currency?: string | null;
};

/**
 * Backend contract source (same as website home carousel):
 * GET /api/tour-packages
 */
export async function listTourPackages(): Promise<TourPackage[]> {
  const { data } = await apiClient.get<TourPackage[]>('/api/tour-packages');

  if (!Array.isArray(data)) {
    return [];
  }

  return data.filter(
    (item) =>
      typeof item?.package_id === 'number' &&
      typeof item?.destination === 'string' &&
      typeof item?.duration_days === 'number' &&
      typeof item?.price_per_person === 'number',
  );
}

export function getTourPackageImageUrl(pkg: TourPackage): string | null {
  return (
    pkg.tour_image_url || pkg.main_image || pkg.gallery_images?.[0] || null
  );
}
