import { SLOT_SEARCH_PRICE } from '@/features/onboarding/constants/travelServices';
import type {
  VisaDetailsResponse,
  VisaInfoItem,
  VisaRuleCheckResponse,
} from '@/features/onboarding/types/visaDetails';

const NOT_AVAILABLE = 'Not available';

/** Used when passport/residence is not set yet so route rules can still load (matches web defaults). */
export const DEFAULT_VISA_RULES_ORIGIN_COUNTRY = 'India';

export function resolveRulesOriginCountry(
  originCountry: { name: string } | null | undefined,
  residenceCountry: { name: string } | null | undefined,
): string {
  return (
    originCountry?.name?.trim() ||
    residenceCountry?.name?.trim() ||
    DEFAULT_VISA_RULES_ORIGIN_COUNTRY
  );
}

/**
 * Matches web: visaDetails.description || general_faqs.general_information[0]
 */
export function resolveWhyVisitDescription(
  visaDetails: VisaDetailsResponse | null | undefined,
): string | null {
  if (!visaDetails) {
    return null;
  }

  const description = visaDetails.description?.trim();
  if (description) {
    return description;
  }

  const firstGeneralInfo =
    visaDetails.general_faqs?.general_information?.[0]?.trim();
  return firstGeneralInfo || null;
}

export function resolveOverviewDescription(
  visaDetails: VisaDetailsResponse | null | undefined,
  countryName: string,
): string {
  const whyVisit = resolveWhyVisitDescription(visaDetails);
  if (whyVisit) {
    return whyVisit;
  }

  if (visaDetails?.is_schengen_country) {
    return `${countryName} is part of the Schengen Zone. A valid visa allows you to travel to 26 Schengen countries.`;
  }

  return 'Country information not yet available for this destination.';
}

export function formatProcessingTimeLabel(
  visaRule: VisaRuleCheckResponse | null | undefined,
  visaInfo: VisaInfoItem[] = [],
  isSchengenDestination = false,
): string {
  if (
    visaRule?.processing_days_min != null &&
    visaRule.processing_days_max != null
  ) {
    if (
      visaRule.processing_days_min === 0 &&
      visaRule.processing_days_max === 0
    ) {
      return 'N/A';
    }

    return `${visaRule.processing_days_min}–${visaRule.processing_days_max} days`;
  }

  if (isSchengenDestination) {
    const fromApi = visaInfo.find(
      (item) => item.title === 'Processing Time',
    )?.value;
    if (fromApi) {
      const normalized = fromApi.replace(/\s*calendar days$/i, '').trim();
      return normalized.length > 0 ? normalized : NOT_AVAILABLE;
    }
  }

  return NOT_AVAILABLE;
}

/**
 * Marketing/service price on Visa Guide — kept in sync with Explore cards
 * (`SLOT_SEARCH_PRICE`) and order summary. Intentionally ignores API
 * `service_fee` / consular `visa_fee` so UI pricing stays consistent.
 */
export function formatPriceLabel(
  _visaRule?: VisaRuleCheckResponse | null,
  _visaDetails?: VisaDetailsResponse | null,
): string {
  return `From $${SLOT_SEARCH_PRICE}`;
}

export function formatStayDurationLabel(
  visaRule: VisaRuleCheckResponse | null | undefined,
  visaInfo: VisaInfoItem[] = [],
  isSchengenDestination = false,
): string {
  if (visaRule?.max_stay_days != null) {
    const days = visaRule.max_stay_days;
    return `Up to ${days} ${days === 1 ? 'day' : 'days'}`;
  }

  if (isSchengenDestination) {
    const fromApi = visaInfo.find(
      (item) => item.title === 'Length of Stay',
    )?.value;
    if (fromApi) {
      return fromApi.split(/\s*\(|\s*within/i)[0]?.trim() || NOT_AVAILABLE;
    }
  }

  return NOT_AVAILABLE;
}

export function formatVisaTypeLabel(
  visaRule: VisaRuleCheckResponse | null | undefined,
  visaInfo: VisaInfoItem[] = [],
): string {
  if (visaRule?.visa_type) {
    return visaRule.visa_type;
  }

  const fromApi = visaInfo.find((item) => item.title === 'Visa Type')?.value;
  return fromApi?.trim() || NOT_AVAILABLE;
}

export function formatTravelInsuranceLabel(
  visaRule: VisaRuleCheckResponse | null | undefined,
): string {
  const documents = visaRule?.required_documents ?? [];
  const hasInsurance = documents.some((doc) => /insurance/i.test(doc));

  if (hasInsurance) {
    return 'Required';
  }

  return NOT_AVAILABLE;
}

export function formatApplicationModeLabel(
  visaRule: VisaRuleCheckResponse | null | undefined,
): string {
  if (visaRule?.appointment_required) {
    return 'In-Person';
  }

  if (visaRule?.appointment_required === false) {
    return 'Online';
  }

  return NOT_AVAILABLE;
}

export function formatEarliestAppointmentLabel(
  centers: { available_dates_count: number }[] | null | undefined,
): string {
  if (!centers || centers.length === 0) {
    return NOT_AVAILABLE;
  }

  const totalSlots = centers.reduce(
    (sum, center) => sum + (center.available_dates_count ?? 0),
    0,
  );

  if (totalSlots <= 0) {
    return NOT_AVAILABLE;
  }

  const bestCenter = centers.reduce((best, center) =>
    center.available_dates_count > best.available_dates_count ? center : best,
  );

  if (bestCenter.available_dates_count > 0) {
    return `${bestCenter.available_dates_count} slots`;
  }

  return NOT_AVAILABLE;
}
