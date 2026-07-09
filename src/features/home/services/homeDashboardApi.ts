import { STATIC_HOME_DASHBOARD_CONTENT } from '@/features/home/constants/homeDashboardData';
import type { HomeDashboardResponse } from '@/features/home/types/homeDashboard';

/**
 * Dashboard data source.
 *
 * When the backend is ready, replace the body of this function with:
 *   return fetch(`${API_URL}/home/dashboard`).then(r => r.json());
 *
 * Keep the `HomeDashboardResponse` shape stable so the UI does not need changes.
 */
export async function fetchHomeDashboard(input: {
  hasActiveApplication: boolean;
}): Promise<HomeDashboardResponse> {
  const mode = input.hasActiveApplication
    ? 'active_application'
    : 'explore_fresh';

  return {
    mode,
    activeApplication: null,
    content: STATIC_HOME_DASHBOARD_CONTENT,
  };
}
