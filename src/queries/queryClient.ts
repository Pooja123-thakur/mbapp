import { QueryClient } from '@tanstack/react-query';

import { QUERY_STALE_TIME_MS } from '@/config/constants';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        retry: (failureCount, error) => {
          if (failureCount >= 3) {
            return false;
          }
          const message = error instanceof Error ? error.message : '';
          return !message.toLowerCase().includes('aborted');
        },
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
