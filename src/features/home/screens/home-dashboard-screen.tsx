import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toast } from '@/components/ui/toast';
import { useApplicationNavigation } from '@/features/application/hooks/useApplicationNavigation';
import { HomeActiveApplicationCard } from '@/features/home/components/home-active-application-card';
import { HomeAlertsSection } from '@/features/home/components/home-alerts-section';
import { HomeDashboardHeader } from '@/features/home/components/home-dashboard-header';
import { HomeDocumentReadinessCard } from '@/features/home/components/home-document-readiness-card';
import { HomePromoBannerCard } from '@/features/home/components/home-promo-banner';
import { HomeSchengenCountriesSection } from '@/features/home/components/home-schengen-countries-section';
import { HomeServicesSection } from '@/features/home/components/home-services-section';
import {
  resolveHomeHorizontalPadding,
  resolveHomeSectionGap,
} from '@/features/home/constants/homeLayout';
import { useHomeDashboard } from '@/features/home/hooks/useHomeDashboard';
import { useHomeApplicationStore } from '@/features/home/store/homeApplicationStore';

export function HomeDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const horizontalPadding = resolveHomeHorizontalPadding(screenWidth);
  const sectionGap = resolveHomeSectionGap(screenWidth);

  const {
    mode,
    activeApplication,
    greeting,
    promo,
    documentReadiness,
    schengenCountries,
    alerts,
    services,
  } = useHomeDashboard();

  const isPaidHome = mode === 'active_application';

  useEffect(() => {
    useHomeApplicationStore.getState().hydrateFromStorage();
  }, []);

  const { openApplicationFlow } = useApplicationNavigation();
  const reviewCompletedSession = useHomeApplicationStore(
    (state) => state.reviewCompletedSession,
  );

  const handleViewDetails = useCallback(() => {
    if (reviewCompletedSession) {
      openApplicationFlow();
      return;
    }

    toast.info('Application details coming soon.');
  }, [reviewCompletedSession, openApplicationFlow]);

  const handleContinueApplication = useCallback(() => {
    openApplicationFlow();
  }, [openApplicationFlow]);

  const handleReviewChecklist = useCallback(() => {
    router.push('/appointment-checklist');
  }, [router]);

  return (
    <View style={styles.root}>
      <View
        pointerEvents="none"
        style={[styles.notchCover, { height: insets.top }]}
      />

      <ScrollView
        bounces
        removeClippedSubviews={false}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 12,
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(insets.bottom, 16) + 24,
            gap: sectionGap,
          },
        ]}
      >
        <HomeDashboardHeader
          greeting={greeting}
          onPressNotifications={() => toast.info('Notifications coming soon.')}
        />

        {isPaidHome && activeApplication ? (
          <HomeActiveApplicationCard
            application={activeApplication}
            screenWidth={screenWidth}
            onPressViewDetails={handleViewDetails}
            onPressContinue={handleContinueApplication}
          />
        ) : null}

        {isPaidHome ? (
          <HomeDocumentReadinessCard
            readiness={documentReadiness}
            screenWidth={screenWidth}
            onPressReviewChecklist={handleReviewChecklist}
          />
        ) : null}

        {isPaidHome ? (
          <HomeAlertsSection
            alerts={alerts}
            onPressViewAll={() => toast.info('All alerts coming soon.')}
          />
        ) : null}

        <HomePromoBannerCard
          promo={promo}
          screenWidth={screenWidth}
          onPressCta={() => router.push('/(tabs)/home')}
        />

        {isPaidHome ? (
          <HomeServicesSection
            services={services}
            onPressManageAll={() => toast.info('Manage services coming soon.')}
          />
        ) : null}

        <HomeSchengenCountriesSection
          countries={schengenCountries}
          screenWidth={screenWidth}
          onPressViewAll={() => router.push('/(tabs)/home')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f5f7fc',
  },
  notchCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: '#f5f7fc',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
