import { apiClient } from '@/api/client';
import { ApiError } from '@/api/types/errors';
import type {
  CreateTravelRequestResult,
  PricePreviewResult,
  TravelRequestDetail,
  TravelRequestListResult,
  TravelRequestPayload,
} from '@/features/travel-requests/types/travelRequest';
import {
  normalizeCreateTravelRequestResult,
  normalizePricePreview,
  normalizeTravelRequestDetail,
  normalizeTravelRequestList,
} from '@/features/travel-requests/utils/normalizeTravelRequest';
import { normalizeTravelRequestUrgency } from '@/features/travel-requests/utils/travelRequestUrgency';

export type ListMyTravelRequestsParams = {
  status?: string;
  month?: string;
  year?: string;
  serviceType?: string;
  search?: string;
  limit?: number;
  offset?: number;
};

function prepareTravelRequestBody(
  payload: TravelRequestPayload,
): Record<string, unknown> {
  const reservationUrgency =
    payload.reservation_urgency ??
    (payload.urgency
      ? normalizeTravelRequestUrgency({
          urgencyHours: null,
          reservationUrgency: payload.urgency,
        })
      : 'Normal');

  const urgency =
    payload.urgency ??
    normalizeTravelRequestUrgency({
      urgencyHours: null,
      reservationUrgency,
    });

  return {
    ...payload,
    request_source: payload.request_source ?? 'mobile',
    reservation_urgency: reservationUrgency,
    urgency,
  };
}

export async function previewTravelRequestPrice(
  payload: TravelRequestPayload,
): Promise<PricePreviewResult> {
  const { data } = await apiClient.post<unknown>(
    '/api/travel-requests/price-preview',
    prepareTravelRequestBody(payload),
  );
  return normalizePricePreview(data);
}

export async function createTravelRequest(
  payload: TravelRequestPayload,
): Promise<CreateTravelRequestResult> {
  const { data } = await apiClient.post<unknown>(
    '/api/travel-requests',
    prepareTravelRequestBody(payload),
  );
  return normalizeCreateTravelRequestResult(data);
}

export async function listMyTravelRequests(
  params: ListMyTravelRequestsParams = {},
): Promise<TravelRequestListResult> {
  const { data } = await apiClient.get<unknown>(
    '/api/travel-requests/my-requests',
    {
      params: {
        status: params.status,
        month: params.month,
        year: params.year,
        service_type: params.serviceType,
        search: params.search,
        limit: params.limit ?? 50,
        offset: params.offset ?? 0,
      },
    },
  );
  return normalizeTravelRequestList(data);
}

export async function getTravelRequestById(
  requestId: number,
): Promise<TravelRequestDetail> {
  const { data } = await apiClient.get<unknown>(
    `/api/travel-requests/${requestId}`,
  );
  const detail = normalizeTravelRequestDetail(data);
  if (!detail) {
    throw new ApiError('Travel request not found.', { code: 'not_found' });
  }
  return detail;
}
