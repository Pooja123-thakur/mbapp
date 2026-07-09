import { refreshSession } from '@/auth/services/refreshSession';

import { createApiClient } from './createClient';

export const apiClient = createApiClient({ refreshSession });

export type { CreateApiClientOptions } from './createClient';
export { createApiClient } from './createClient';
