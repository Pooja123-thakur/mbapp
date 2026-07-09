import { useMemo } from 'react';

import { getClientEnv } from '@/config/env';

export function useAppEnv() {
  return useMemo(() => getClientEnv(), []);
}
