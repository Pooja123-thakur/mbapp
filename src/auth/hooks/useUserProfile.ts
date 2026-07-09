import { useQuery } from '@tanstack/react-query';

import { getUserProfile } from '@/api/services/user';
import { useAuthSession } from '@/auth/hooks/useAuthSession';

export const userProfileQueryKey = ['app', 'user', 'profile'] as const;

export function useUserProfile() {
  const { accessToken, hydrated } = useAuthSession();

  return useQuery({
    queryKey: userProfileQueryKey,
    queryFn: getUserProfile,
    enabled: hydrated && Boolean(accessToken),
    staleTime: 1000 * 60 * 5,
  });
}
