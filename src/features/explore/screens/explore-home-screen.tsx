import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toast } from '@/components/ui/toast';
import { ExploreDestinationCard } from '@/features/explore/components/explore-destination-card';
import { ExploreEntryRequirementIcon } from '@/features/explore/components/explore-entry-requirement-icon';
import {
  ENTRY_REQUIREMENTS,
  RECOMMENDED_DESTINATIONS,
  type RecommendedDestination,
} from '@/features/explore/constants/exploreHomeData';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import { VisaApplicationSheet } from '@/features/onboarding/components/visa-application-sheet';
import {
  useCountries,
  useFilteredCountries,
} from '@/features/onboarding/hooks/useCountries';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import type { Country } from '@/features/onboarding/types/country';
import {
  parseDateKey,
  toDateKey,
} from '@/features/onboarding/utils/formatTravelDateRange';

import ExploreHeaderBg from '../../../../assets/explore/header-bg.svg';

const DEFAULT_PASSPORT_COUNTRY: Country = {
  name: 'India',
  alpha2: 'IN',
};

function passportHolderLabel(country: Country): string {
  const base = country.name.trim();
  if (!base) {
    return 'Passport Holder';
  }

  // Match existing copy: "Indian Passport Holder" for India; otherwise "{Name} Passport Holder".
  if (country.alpha2.toUpperCase() === 'IN') {
    return 'Indian Passport Holder';
  }

  return `${base} Passport Holder`;
}

function resolveExploreHeroBottomSpacing(screenWidth: number) {
  return Math.round((screenWidth / 375) * 40);
}

function resolveExploreBodyCornerRadius(screenWidth: number) {
  return Math.round((screenWidth / 375) * 40);
}

function resolveExploreBodyOverlap(screenWidth: number) {
  return Math.round(resolveExploreBodyCornerRadius(screenWidth) * 0.85);
}

function toCountry(destination: RecommendedDestination): Country {
  return {
    name: destination.name,
    alpha2: destination.alpha2,
  };
}

export function ExploreHomeScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const heroBottomSpacing = resolveExploreHeroBottomSpacing(screenWidth);
  const bodyOverlap = resolveExploreBodyOverlap(screenWidth);
  const bodyCornerRadius = resolveExploreBodyCornerRadius(screenWidth);
  const tripType = useOnboardingStore((state) => state.tripType);
  const travelStart = useOnboardingStore((state) => state.travelStart);
  const travelEnd = useOnboardingStore((state) => state.travelEnd);
  const passportCountries = useOnboardingStore(
    (state) => state.passportCountries,
  );
  const setFlow = useOnboardingStore((state) => state.setFlow);
  const setDestinationCountry = useOnboardingStore(
    (state) => state.setDestinationCountry,
  );
  const setGuideCountry = useOnboardingStore((state) => state.setGuideCountry);
  const setTripDetails = useOnboardingStore((state) => state.setTripDetails);
  const setTravelPurpose = useOnboardingStore(
    (state) => state.setTravelPurpose,
  );
  const setPassportCountries = useOnboardingStore(
    (state) => state.setPassportCountries,
  );
  const setResidenceCountry = useOnboardingStore(
    (state) => state.setResidenceCountry,
  );

  const [visaSheetVisible, setVisaSheetVisible] = useState(false);
  const [passportPickerOpen, setPassportPickerOpen] = useState(false);
  const [passportSearchQuery, setPassportSearchQuery] = useState('');
  const [selectedDestination, setSelectedDestination] =
    useState<RecommendedDestination | null>(null);

  const {
    data: countries,
    isLoading: countriesLoading,
    isError: countriesError,
    refetch: refetchCountries,
  } = useCountries();
  const filteredCountries = useFilteredCountries(
    countries,
    passportSearchQuery,
  );

  const activePassport = passportCountries[0] ?? DEFAULT_PASSPORT_COUNTRY;

  const sheetCountry = useMemo(
    () => (selectedDestination ? toCountry(selectedDestination) : null),
    [selectedDestination],
  );

  const openPassportPicker = () => {
    setPassportSearchQuery('');
    setPassportPickerOpen(true);
  };

  const handlePassportSelect = (country: Country) => {
    const remaining = passportCountries.filter(
      (item) => item.alpha2 !== country.alpha2,
    );
    // Explore chip = web "From" — keep passport + residence aligned for center lookup.
    setPassportCountries([country, ...remaining]);
    setResidenceCountry(country);
    setPassportPickerOpen(false);
  };

  const openVisaGuide = (destination: RecommendedDestination) => {
    // Explore has no purpose-of-travel step — match web default (?category=tourist).
    setTravelPurpose('tourism');
    setSelectedDestination(destination);
    setDestinationCountry(toCountry(destination));
    setVisaSheetVisible(true);
  };

  const handleVisaSheetContinue = (payload: {
    tripType: 'single' | 'multi';
    travelStart: Date;
    travelEnd: Date;
    guideCountry: Country;
    schengenLegs: {
      country: Country;
      travelStart: Date;
      travelEnd: Date;
    }[];
  }) => {
    setTravelPurpose('tourism');
    setFlow('visa_preparation');
    setTripDetails({
      tripType: payload.tripType,
      travelStart: toDateKey(payload.travelStart),
      travelEnd: toDateKey(payload.travelEnd),
      guideCountry: payload.guideCountry,
      schengenLegs: payload.schengenLegs.map((leg) => ({
        country: leg.country,
        travelStart: toDateKey(leg.travelStart),
        travelEnd: toDateKey(leg.travelEnd),
      })),
    });
    setGuideCountry(payload.guideCountry);
    setVisaSheetVisible(false);
    router.push('/onboarding/visa-guide');
  };

  return (
    <>
      <View style={styles.root}>
        <View
          pointerEvents="none"
          style={[styles.notchCover, { height: insets.top }]}
        />

        <ScrollView
          bounces
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.hero}>
            <ExploreHeaderBg
              pointerEvents="none"
              width={screenWidth}
              height={screenWidth * (279 / 375)}
              preserveAspectRatio="xMidYMin slice"
              style={styles.heroBackground}
            />

            <View
              style={[
                styles.heroContent,
                {
                  paddingTop: insets.top + 8,
                  paddingBottom: heroBottomSpacing,
                },
              ]}
            >
              <View style={styles.heroHeader}>
                <View style={styles.heroCopy}>
                  <Text style={styles.heroTitle}>Explore Destination</Text>
                  <Text style={styles.heroSubtitle}>
                    Find countries that match your passport and travel plans.
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Notifications"
                  style={styles.notificationButton}
                >
                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color="#386EFF"
                  />
                </Pressable>
              </View>

              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={18} color="#8c95ac" />
                <TextInput
                  placeholder="Where would you like to travel?"
                  placeholderTextColor="#8c95ac"
                  style={styles.searchInput}
                />
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change passport country"
                onPress={openPassportPicker}
                style={styles.passportChip}
              >
                <CountryFlag alpha2={activePassport.alpha2} size="sm" />
                <Text style={styles.passportChipText}>
                  {passportHolderLabel(activePassport)}
                </Text>
                <Ionicons name="chevron-down" size={16} color="#5c6478" />
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.body,
              {
                marginTop: -bodyOverlap,
                borderTopLeftRadius: bodyCornerRadius,
                borderTopRightRadius: bodyCornerRadius,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="globe-outline" size={16} color="#386EFF" />
              </View>
              <Text style={styles.sectionTitle}>
                Browse by Entry Requirement
              </Text>
            </View>

            <ScrollView
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              style={styles.entryRowScroll}
              contentContainerStyle={styles.entryRowContent}
            >
              {ENTRY_REQUIREMENTS.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  style={styles.entryItem}
                  onPress={() =>
                    toast.info(`${item.label} filters coming soon`)
                  }
                >
                  <View style={styles.entryIconWrap}>
                    <ExploreEntryRequirementIcon
                      iconId={item.iconId}
                      size={50}
                    />
                  </View>
                  <Text style={styles.entryLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={[styles.sectionHeader, styles.sectionHeaderSpaced]}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="sparkles-outline" size={16} color="#386EFF" />
              </View>
              <Text style={styles.sectionTitle}>Recommended for you</Text>
            </View>

            <View style={styles.destinationList}>
              {RECOMMENDED_DESTINATIONS.map((destination) => (
                <ExploreDestinationCard
                  key={destination.id}
                  destination={destination}
                  onPressViewGuide={() => openVisaGuide(destination)}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </View>

      <VisaApplicationSheet
        visible={visaSheetVisible}
        country={sheetCountry}
        presentation="start-application"
        initialTripType={tripType}
        initialTravelStart={travelStart ? parseDateKey(travelStart) : null}
        initialTravelEnd={travelEnd ? parseDateKey(travelEnd) : null}
        onClose={() => setVisaSheetVisible(false)}
        onPrimaryCountryChange={setDestinationCountry}
        onContinue={handleVisaSheetContinue}
      />

      <CountrySelectorModal
        visible={passportPickerOpen}
        title="Select your Citizenship"
        variant="passport"
        selectionMode="single"
        selectedCountry={activePassport}
        countries={filteredCountries}
        loading={countriesLoading}
        errorMessage={
          countriesError ? 'Failed to load countries from backend API.' : null
        }
        searchQuery={passportSearchQuery}
        onSearchQueryChange={setPassportSearchQuery}
        onSelectCountry={handlePassportSelect}
        onClose={() => setPassportPickerOpen(false)}
        onRetry={() => {
          void refetchCountries();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },
  notchCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: '#386EFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  hero: {
    position: 'relative',
    overflow: 'hidden',
  },
  heroBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
    paddingHorizontal: 16,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  heroCopy: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
  },
  heroSubtitle: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.92)',
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    padding: 0,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  passportChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  passportChipText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  body: {
    position: 'relative',
    zIndex: 2,
    backgroundColor: '#fff',
    overflow: 'hidden',
    paddingTop: 22,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionHeaderSpaced: {
    marginTop: 8,
  },
  sectionIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  entryRowScroll: {
    marginHorizontal: -16,
    marginBottom: 24,
  },
  entryRowContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  entryItem: {
    width: 76,
    alignItems: 'center',
    gap: 8,
  },
  entryIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#E1E9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
    textAlign: 'center',
    lineHeight: 14,
  },
  destinationList: {
    gap: 16,
  },
});
