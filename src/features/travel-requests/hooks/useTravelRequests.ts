import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createTravelRequest,
  getTravelRequestById,
  listMyTravelRequests,
  type ListMyTravelRequestsParams,
  previewTravelRequestPrice,
} from '@/api/services/travelRequests';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { TravelRequestPayload } from '@/features/travel-requests/types/travelRequest';

export const myTravelRequestsQueryKey = [
  'app',
  'travel-requests',
  'my',
] as const;

export function travelRequestDetailQueryKey(requestId: number) {
  return ['app', 'travel-requests', 'detail', requestId] as const;
}

export function useMyTravelRequests(params: ListMyTravelRequestsParams = {}) {
  const { accessToken, hydrated } = useAuthSession();

  return useQuery({
    queryKey: [...myTravelRequestsQueryKey, params],
    queryFn: () => listMyTravelRequests(params),
    enabled: hydrated && Boolean(accessToken),
    staleTime: 1000 * 60,
  });
}

export function useTravelRequestDetail(requestId: number | null) {
  const { accessToken, hydrated } = useAuthSession();

  return useQuery({
    queryKey: travelRequestDetailQueryKey(requestId ?? 0),
    queryFn: () => getTravelRequestById(requestId as number),
    enabled:
      hydrated && Boolean(accessToken) && requestId != null && requestId > 0,
    staleTime: 1000 * 60,
  });
}

export function usePricePreviewMutation() {
  return useMutation({
    mutationFn: (payload: TravelRequestPayload) =>
      previewTravelRequestPrice(payload),
  });
}

export function useCreateTravelRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TravelRequestPayload) => createTravelRequest(payload),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: myTravelRequestsQueryKey,
      });
      queryClient.setQueryData(
        travelRequestDetailQueryKey(result.requestId),
        result,
      );
    },
  });
}
