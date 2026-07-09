import { useMemo } from 'react';

import {
  STATIC_EXPLORE_HOME_GREETING,
  STATIC_HOME_DASHBOARD_CONTENT,
} from '@/features/home/constants/homeDashboardData';
import {
  getHomeDisplayApplication,
  useHomeApplicationStore,
} from '@/features/home/store/homeApplicationStore';

export function useHomeDashboard() {
  const activeApplication = useHomeApplicationStore(
    (state) => state.activeApplication,
  );
  const reviewCompletedSession = useHomeApplicationStore(
    (state) => state.reviewCompletedSession,
  );
  const paymentCompleted = useHomeApplicationStore(
    (state) => state.paymentCompleted,
  );

  return useMemo(() => {
    const hasActiveApplication = paymentCompleted || activeApplication != null;
    const mode = hasActiveApplication ? 'active_application' : 'explore_fresh';
    const content = STATIC_HOME_DASHBOARD_CONTENT;
    const displayApplication = getHomeDisplayApplication(
      activeApplication,
      reviewCompletedSession,
    );

    return {
      mode,
      activeApplication: displayApplication,
      greeting: hasActiveApplication
        ? content.greeting
        : STATIC_EXPLORE_HOME_GREETING,
      promo: content.promo,
      documentReadiness: content.documentReadiness,
      schengenCountries: content.schengenCountries,
      alerts: mode === 'active_application' ? content.alerts : [],
      services: mode === 'active_application' ? content.services : [],
    };
  }, [activeApplication, paymentCompleted, reviewCompletedSession]);
}
