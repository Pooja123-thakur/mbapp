import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ImageBackground,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { AddSchengenCountryModal } from '@/features/onboarding/components/add-schengen-country-modal';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { VisaGuideApplicationSteps } from '@/features/onboarding/components/visa-guide-application-steps';
import { VisaGuidePopularAttractions } from '@/features/onboarding/components/visa-guide-popular-attractions';
import {
  VisaGuideBodySkeleton,
  VisaGuideHeroSkeleton,
} from '@/features/onboarding/components/visa-guide-skeleton';
import { useCountries } from '@/features/onboarding/hooks/useCountries';
import { useVisaDestinations } from '@/features/onboarding/hooks/useVisaDestinations';
import { useVisaDetailsFromDraft } from '@/features/onboarding/hooks/useVisaDetailsFromDraft';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import type { Country } from '@/features/onboarding/types/country';
import { getFlagEmojiFromAlpha2 } from '@/features/onboarding/utils/countryFlag';
import { mapApiApplicationSteps } from '@/features/onboarding/utils/mapApiApplicationSteps';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type GuideTab = 'overview' | 'steps';

function GuideStat({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.statItem}>
      <View style={styles.statIconWrap}>
        <Ionicons name={icon} size={18} color="#386EFF" />
      </View>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function SnapshotCard({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.snapshotCard}>
      <Ionicons name={icon} size={18} color="#386EFF" />
      <Text style={styles.snapshotLabel}>{label}</Text>
      <Text style={styles.snapshotValue}>{value}</Text>
    </View>
  );
}

export function VisaGuideScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const guideCountry = useOnboardingStore((state) => state.guideCountry);
  const destinationCountry = useOnboardingStore(
    (state) => state.destinationCountry,
  );
  const tripType = useOnboardingStore((state) => state.tripType);
  const schengenLegs = useOnboardingStore((state) => state.schengenLegs);
  const setGuideCountry = useOnboardingStore((state) => state.setGuideCountry);
  const { destinations } = useVisaDestinations();
  const {
    data: countries = [],
    isLoading: countriesLoading,
    isError: countriesError,
    error,
    refetch,
  } = useCountries();

  const [activeTab, setActiveTab] = useState<GuideTab>('overview');
  const [extraGuideCountries, setExtraGuideCountries] = useState<Country[]>([]);
  const [addCountryVisible, setAddCountryVisible] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const guideCountries = useMemo(() => {
    const fromLegs = schengenLegs.map((leg) => leg.country);
    const seen = new Set(fromLegs.map((country) => country.alpha2));
    const extras = extraGuideCountries.filter(
      (country) => !seen.has(country.alpha2),
    );

    if (fromLegs.length > 0) {
      return [...fromLegs, ...extras];
    }

    if (guideCountry) {
      seen.add(guideCountry.alpha2);
      return [
        guideCountry,
        ...extras.filter((country) => country.alpha2 !== guideCountry.alpha2),
      ];
    }

    return destinationCountry ? [destinationCountry, ...extras] : extras;
  }, [schengenLegs, extraGuideCountries, guideCountry, destinationCountry]);

  const isMultiCountryTrip = tripType === 'multi';
  const activeCountry = isMultiCountryTrip
    ? (guideCountry ?? guideCountries[0] ?? destinationCountry)
    : (guideCountry ?? destinationCountry);

  const matchedDestination = useMemo(() => {
    if (!activeCountry) {
      return null;
    }

    return (
      destinations.find(
        (destination) => destination.country.alpha2 === activeCountry.alpha2,
      ) ??
      destinations.find((destination) =>
        destination.country.name
          .toLowerCase()
          .includes(activeCountry.name.toLowerCase()),
      ) ??
      null
    );
  }, [activeCountry, destinations]);

  const countryName = activeCountry?.name ?? 'Destination';
  const heroImage = matchedDestination?.image;

  const {
    content: visaContent,
    isDetailsError,
    isLoading: visaDetailsLoading,
    isError: visaDetailsError,
    error: visaDetailsErrorMessage,
    refetch: refetchVisaDetails,
  } = useVisaDetailsFromDraft({
    destinationCountry: activeCountry,
    enabled: Boolean(activeCountry),
  });

  const applicationSteps = useMemo(
    () => mapApiApplicationSteps(visaContent.applicationSteps),
    [visaContent.applicationSteps],
  );

  const handleSelectCountry = (country: Country) => {
    setGuideCountry(country);
  };

  const handleTabChange = (tab: GuideTab) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveTab(tab);
  };

  const handleAddCountry = (country: Country) => {
    if (guideCountries.some((item) => item.alpha2 === country.alpha2)) {
      return;
    }

    setExtraGuideCountries((current) => [...current, country]);
    setGuideCountry(country);
    setAddCountryVisible(false);
    setCountrySearch('');
  };

  const handleFooterPress = () => {
    router.push('/onboarding/appointment-slot');
  };

  const footerLabel =
    activeTab === 'steps'
      ? 'Start Application'
      : `Apply for ${countryName} Visa`;

  const showContentSkeleton = visaDetailsLoading;

  const renderHeroContent = () => (
    <View style={[styles.heroOverlay, { paddingTop: insets.top + 8 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Ionicons name="arrow-back" size={20} color="#1a1a2e" />
      </Pressable>

      <View style={styles.heroCopy}>
        {showContentSkeleton ? (
          <VisaGuideHeroSkeleton />
        ) : (
          <>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>Schengen Visa Guide</Text>
            </View>
            <Text style={styles.heroTitle}>
              {countryName} Visa Guide{' '}
              {getFlagEmojiFromAlpha2(activeCountry?.alpha2 ?? 'EU')}
            </Text>
            <Text style={styles.heroSubtitle}>
              Your complete guide to apply for an {countryName} Schengen visa.
            </Text>
          </>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        {showContentSkeleton ? (
          <View style={[styles.hero, styles.heroFallback]}>
            {renderHeroContent()}
          </View>
        ) : heroImage ? (
          <ImageBackground
            source={heroImage}
            style={styles.hero}
            imageStyle={styles.heroImage}
          >
            {renderHeroContent()}
          </ImageBackground>
        ) : (
          <View style={[styles.hero, styles.heroFallback]}>
            {renderHeroContent()}
          </View>
        )}

        <View style={styles.body}>
          {showContentSkeleton ? (
            <VisaGuideBodySkeleton showCountrySwitcher={isMultiCountryTrip} />
          ) : (
            <>
              {isMultiCountryTrip ? (
                <View style={styles.countrySwitcher}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.countryChipScroll}
                    contentContainerStyle={styles.countryChipRow}
                  >
                    {guideCountries.map((country) => {
                      const selected = country.alpha2 === activeCountry?.alpha2;

                      return (
                        <Pressable
                          key={country.alpha2}
                          accessibilityRole="button"
                          onPress={() => handleSelectCountry(country)}
                          style={[
                            styles.countryChip,
                            selected && styles.countryChipSelected,
                          ]}
                        >
                          <CountryFlag alpha2={country.alpha2} size="sm" />
                          <Text
                            style={[
                              styles.countryChipText,
                              selected && styles.countryChipTextSelected,
                            ]}
                          >
                            {country.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setAddCountryVisible(true)}
                    style={styles.addChip}
                  >
                    <Text style={styles.addChipText}>Add</Text>
                    <View style={styles.addChipIcon}>
                      <Ionicons name="add" size={16} color="#386EFF" />
                    </View>
                  </Pressable>
                </View>
              ) : null}

              <View style={styles.statsRow}>
                <GuideStat
                  icon="calendar-outline"
                  label="Processing"
                  value={visaContent.processingTime}
                />
                <View style={styles.statDivider} />
                <GuideStat
                  icon="cash-outline"
                  label="Price"
                  value={visaContent.priceLabel}
                />
                <View style={styles.statDivider} />
                <GuideStat
                  icon="document-text-outline"
                  label="Earliest Appointment"
                  value={visaContent.earliestAppointment}
                />
              </View>

              {visaDetailsError ? (
                <View style={styles.errorState}>
                  <Text style={styles.errorText}>
                    {visaDetailsErrorMessage instanceof Error
                      ? visaDetailsErrorMessage.message
                      : 'Unable to load visa details for this destination.'}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void refetchVisaDetails()}
                    style={styles.retryButton}
                  >
                    <Text style={styles.retryButtonText}>Try again</Text>
                  </Pressable>
                </View>
              ) : null}

              <View style={styles.tabRow}>
                {(
                  [
                    ['overview', 'Overview'],
                    ['steps', 'Application Steps'],
                  ] as const
                ).map(([key, label]) => (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    onPress={() => handleTabChange(key)}
                    style={[
                      styles.tabButton,
                      activeTab === key && styles.tabButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        activeTab === key && styles.tabTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {activeTab === 'overview' ? (
                <Animated.View
                  entering={FadeIn.duration(260)}
                  exiting={FadeOut.duration(180)}
                >
                  <Text style={styles.sectionTitle}>
                    Why Visit {countryName}?
                  </Text>
                  {visaContent.whyVisitDescription ? (
                    <Text style={styles.sectionBody}>
                      {visaContent.whyVisitDescription}
                    </Text>
                  ) : isDetailsError ? (
                    <Text style={styles.sectionBodyEmpty}>
                      Unable to load country information. Pull to refresh or try
                      again.
                    </Text>
                  ) : (
                    <Text style={styles.sectionBodyEmpty}>
                      Country information not yet available for this
                      destination.
                    </Text>
                  )}

                  <VisaGuidePopularAttractions
                    attractions={visaContent.popularAttractions}
                    countryName={countryName}
                  />

                  <Text style={styles.sectionTitle}>Visa Snapshot</Text>
                  <View style={styles.snapshotGrid}>
                    <SnapshotCard
                      icon="calendar-outline"
                      label="Stay Duration"
                      value={visaContent.stayDuration}
                    />
                    <SnapshotCard
                      icon="document-text-outline"
                      label="Visa Type"
                      value={visaContent.visaType}
                    />
                    <SnapshotCard
                      icon="shield-checkmark-outline"
                      label="Travel Insurance"
                      value={visaContent.travelInsurance}
                    />
                    <SnapshotCard
                      icon="person-outline"
                      label="Application Mode"
                      value={visaContent.applicationMode}
                    />
                  </View>
                </Animated.View>
              ) : null}

              {activeTab === 'steps' ? (
                <VisaGuideApplicationSteps
                  countryName={countryName}
                  overviewDescription={
                    visaContent.whyVisitDescription ?? undefined
                  }
                  steps={applicationSteps}
                  isActive={activeTab === 'steps'}
                />
              ) : null}
            </>
          )}
        </View>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}
      >
        <Button
          label={footerLabel}
          variant="primary"
          disabled={showContentSkeleton}
          onPress={handleFooterPress}
        />
      </View>

      {isMultiCountryTrip ? (
        <AddSchengenCountryModal
          visible={addCountryVisible}
          countries={countries}
          excludedAlpha2={guideCountries.map((country) => country.alpha2)}
          loading={countriesLoading}
          errorMessage={
            countriesError
              ? (error?.message ?? 'Failed to load countries.')
              : null
          }
          searchQuery={countrySearch}
          onSearchQueryChange={setCountrySearch}
          onAddCountry={handleAddCountry}
          onClose={() => {
            setAddCountryVisible(false);
            setCountrySearch('');
          }}
          onRetry={() => void refetch()}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fc',
  },
  hero: {
    height: 280,
    backgroundColor: '#1a2744',
  },
  heroFallback: {
    backgroundColor: '#1a2744',
  },
  heroImage: {
    resizeMode: 'cover',
  },
  heroOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 28,
    backgroundColor: 'rgba(10, 16, 32, 0.42)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    gap: 8,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: 'rgba(56, 110, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  heroBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#d8e6ff',
  },
  heroTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: '#fff',
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  body: {
    marginTop: -24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
  },
  countrySwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 18,
  },
  countryChipScroll: {
    flex: 1,
  },
  countryChipRow: {
    gap: 10,
    paddingRight: 2,
  },
  countryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#e3e8f4',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  countryChipSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#eef3ff',
  },
  countryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  countryChipTextSelected: {
    color: '#386EFF',
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#eef3ff',
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
    flexShrink: 0,
  },
  addChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#386EFF',
  },
  addChipIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#dce8ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingVertical: 14,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  statIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#8c95ac',
    textAlign: 'center',
  },
  statValue: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '700',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e8ecf5',
  },
  errorState: {
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ffd5d5',
    backgroundColor: '#fff5f5',
    padding: 14,
    gap: 10,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#8b3a3a',
  },
  retryButton: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ffb4b4',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  retryButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#c0392b',
  },
  tabRow: {
    marginTop: 18,
    flexDirection: 'row',
    borderRadius: 14,
    backgroundColor: '#f3f6fb',
    padding: 4,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 10,
  },
  tabButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#1a2744',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8c95ac',
  },
  tabTextActive: {
    color: '#386EFF',
  },
  sectionTitle: {
    marginTop: 22,
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  sectionBody: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    color: '#5c6478',
  },
  sectionBodyEmpty: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    color: '#8c95ac',
    fontStyle: 'italic',
  },
  snapshotGrid: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  snapshotCard: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 14,
    backgroundColor: '#fff',
    padding: 14,
    gap: 6,
  },
  snapshotLabel: {
    fontSize: 12,
    color: '#8c95ac',
  },
  snapshotValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#e8ecf5',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
