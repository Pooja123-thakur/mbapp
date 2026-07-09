import type {
  GeneralFaqs,
  PopularAttraction,
  VisaDetailsResponse,
} from '@/features/onboarding/types/visaDetails';

function normalizeGeneralFaqs(raw: unknown): GeneralFaqs | undefined {
  if (!raw) {
    return undefined;
  }

  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as GeneralFaqs;
    } catch {
      return undefined;
    }
  }

  if (typeof raw === 'object') {
    const faqs = raw as Record<string, unknown>;
    const toStringArray = (value: unknown) =>
      Array.isArray(value)
        ? value.filter((item): item is string => typeof item === 'string')
        : [];

    return {
      general_information: toStringArray(faqs.general_information),
      eligibility_and_requirements: toStringArray(
        faqs.eligibility_and_requirements,
      ),
      application_process: toStringArray(faqs.application_process),
      entry_and_exit_regulations: toStringArray(
        faqs.entry_and_exit_regulations,
      ),
      status_tracking: toStringArray(faqs.status_tracking),
    };
  }

  return undefined;
}

function normalizePopularAttractions(raw: unknown): PopularAttraction[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const attraction = item as Partial<PopularAttraction>;
      return {
        icon: typeof attraction.icon === 'string' ? attraction.icon : '',
        title: typeof attraction.title === 'string' ? attraction.title : '',
        tip: typeof attraction.tip === 'string' ? attraction.tip : '',
        image_url:
          typeof attraction.image_url === 'string'
            ? attraction.image_url
            : null,
      };
    })
    .filter((item) => item.title.length > 0);
}

function readDescription(record: Record<string, unknown>): string | null {
  const raw = record.description;
  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeVisaDetailsResponse(
  data: unknown,
): VisaDetailsResponse | null {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const record = data as Record<string, unknown>;

  return {
    country: typeof record.country === 'string' ? record.country : undefined,
    country_code:
      typeof record.country_code === 'string' ? record.country_code : undefined,
    is_schengen_country: Boolean(record.is_schengen_country),
    video_url:
      typeof record.video_url === 'string'
        ? record.video_url
        : (record.video_url ?? null),
    general_faqs: normalizeGeneralFaqs(record.general_faqs),
    description: readDescription(record),
    approval_rate:
      typeof record.approval_rate === 'number' ? record.approval_rate : null,
    approval_source:
      typeof record.approval_source === 'string'
        ? record.approval_source
        : null,
    popular_attractions: normalizePopularAttractions(
      record.popular_attractions,
    ),
    countries_covered: Array.isArray(record.countries_covered)
      ? (record.countries_covered as VisaDetailsResponse['countries_covered'])
      : [],
    service_benefits: Array.isArray(record.service_benefits)
      ? record.service_benefits.filter(
          (item): item is string => typeof item === 'string',
        )
      : [],
    service_fee:
      typeof record.service_fee === 'number' ? record.service_fee : null,
    application_steps: Array.isArray(record.application_steps)
      ? (record.application_steps as VisaDetailsResponse['application_steps'])
      : null,
  };
}
