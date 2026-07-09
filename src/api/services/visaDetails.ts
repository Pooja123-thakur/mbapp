import { apiClient } from '@/api/client';
import { ApiError } from '@/api/types/errors';
import type {
  VisaAppointmentCalendarResponse,
  VisaCategory,
  VisaCenterResponse,
  VisaDetailsResponse,
  VisaRuleCheckResponse,
} from '@/features/onboarding/types/visaDetails';
import { normalizeVisaDetailsResponse } from '@/features/onboarding/utils/normalizeVisaDetailsResponse';

export type GetVisaDetailsByCountryParams = {
  country: string;
  visaCategory: VisaCategory;
};

export type CheckVisaRuleParams = {
  originCountry: string;
  destinationCountry: string;
  visaCategory: VisaCategory;
};

export async function getVisaDetailsByCountry({
  country,
  visaCategory,
}: GetVisaDetailsByCountryParams): Promise<VisaDetailsResponse | null> {
  try {
    const { data } = await apiClient.get<unknown>(
      `/api/services/visa/country/${encodeURIComponent(country)}`,
      {
        params: {
          visa_category: visaCategory,
        },
      },
    );

    return normalizeVisaDetailsResponse(data);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'not_found') {
      return null;
    }

    throw error;
  }
}

export async function checkVisaRule({
  originCountry,
  destinationCountry,
  visaCategory,
}: CheckVisaRuleParams): Promise<VisaRuleCheckResponse> {
  const { data } = await apiClient.get<VisaRuleCheckResponse>(
    '/api/services/visa/rules/check',
    {
      params: {
        origin_country: originCountry,
        destination_country: destinationCountry,
        visa_category: visaCategory,
      },
    },
  );

  return data;
}

export async function listVisaCenters(
  destinationCountryCode: string,
  fromCountryCode: string,
  visaCategory: VisaCategory,
): Promise<VisaCenterResponse[]> {
  const { data } = await apiClient.get<VisaCenterResponse[]>(
    `/api/visa-appointments/${encodeURIComponent(destinationCountryCode)}/centers`,
    {
      params: {
        from_country: fromCountryCode,
        visa_type: visaCategory,
      },
    },
  );

  return Array.isArray(data) ? data : [];
}

export type GetVisaAppointmentCalendarParams = {
  destinationCountryCode: string;
  fromCountryCode: string;
  visaCategory: VisaCategory;
  centerId?: number | null;
};

export async function getVisaAppointmentCalendar({
  destinationCountryCode,
  fromCountryCode,
  visaCategory,
  centerId,
}: GetVisaAppointmentCalendarParams): Promise<VisaAppointmentCalendarResponse> {
  const { data } = await apiClient.get<VisaAppointmentCalendarResponse>(
    `/api/visa-appointments/${encodeURIComponent(destinationCountryCode)}/calendar`,
    {
      params: {
        from_country: fromCountryCode,
        visa_type: visaCategory,
        ...(centerId != null ? { center_id: centerId } : {}),
      },
    },
  );

  return {
    available_dates: Array.isArray(data?.available_dates)
      ? data.available_dates
      : [],
    periods_by_date: data?.periods_by_date ?? null,
  };
}
