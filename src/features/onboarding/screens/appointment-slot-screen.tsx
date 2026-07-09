import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  getVisaAppointmentCalendar,
  listVisaCenters,
} from '@/api/services/visaDetails';
import { AppointmentCityCard } from '@/features/onboarding/components/appointment-city-card';
import { NoSlotsAvailableFlow } from '@/features/onboarding/components/no-slots-available-flow';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { VfsAppointmentModal } from '@/features/onboarding/components/vfs-appointment-modal';
import { type AppointmentCity } from '@/features/onboarding/constants/appointmentCities';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import {
  formatAppointmentLabels,
  useVisaApplicationStore,
} from '@/features/onboarding/store/visaApplicationStore';
import { mapVisaCentersToAppointmentCities } from '@/features/onboarding/utils/mapVisaCentersToCities';

export function AppointmentSlotScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { appointmentSlot } = useOnboardingFlowConfig();
  const setAppointment = useVisaApplicationStore((s) => s.setAppointment);
  const destinationCountry = useOnboardingStore((s) => s.destinationCountry);
  const guideCountry = useOnboardingStore((s) => s.guideCountry);
  const residenceCountry = useOnboardingStore((s) => s.residenceCountry);
  const passportCountries = useOnboardingStore((s) => s.passportCountries);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<AppointmentCity | null>(
    null,
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [noSlotsFlowVisible, setNoSlotsFlowVisible] = useState(false);

  const destinationCode = (
    guideCountry?.alpha2 ??
    destinationCountry?.alpha2 ??
    ''
  ).toUpperCase();
  // Match web "From": residence first, else passport citizenship, else India.
  const residencyCode = (
    residenceCountry?.alpha2 ??
    passportCountries[0]?.alpha2 ??
    'IN'
  ).toUpperCase();
  const fromCountryLabel =
    residenceCountry?.name ?? passportCountries[0]?.name ?? 'India';

  const centersQuery = useQuery({
    queryKey: ['visa', 'centers', destinationCode, residencyCode, 'tourist'],
    queryFn: () => listVisaCenters(destinationCode, residencyCode, 'tourist'),
    enabled: destinationCode.length === 2,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });

  const countryCalendarQuery = useQuery({
    queryKey: [
      'visa',
      'calendar',
      destinationCode,
      residencyCode,
      'all',
      'tourist',
    ],
    queryFn: () =>
      getVisaAppointmentCalendar({
        destinationCountryCode: destinationCode,
        fromCountryCode: residencyCode,
        visaCategory: 'tourist',
        centerId: null,
      }),
    enabled: destinationCode.length === 2,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });

  const liveCities = useMemo(() => {
    const centers = centersQuery.data ?? [];
    const mapped = mapVisaCentersToAppointmentCities(centers);
    const countryDates = countryCalendarQuery.data?.available_dates ?? [];
    const countryHasSlots = countryDates.length > 0;
    const anyCenterHasSlots = mapped.some((city) => city.slots > 0);

    // Scraped slots are often country-level only (centers all show 0). When that
    // happens, re-label centers as available using the country calendar.
    if (countryHasSlots && !anyCenterHasSlots) {
      const earliest = countryDates[0];
      const earliestLabel = earliest
        ? new Date(`${earliest}T00:00:00`).toLocaleString('en-US', {
            day: 'numeric',
            month: 'short',
          })
        : null;

      return mapped.map((city) => ({
        ...city,
        status: 'available' as const,
        availabilityLabel: earliestLabel
          ? `Next availability : ${earliestLabel}`
          : 'Dates available on calendar',
        slots: countryDates.length,
        iconBg: '#e8f7ee',
        iconColor: '#1f9d55',
        themeColor: '#1f9d55',
      }));
    }

    return mapped;
  }, [centersQuery.data, countryCalendarQuery.data?.available_dates]);

  // Never fall back to hardcoded India cities — that ignores the selected passport/residence.
  const cities = liveCities;

  const contentWidth = Math.min(width - 32, 420);
  const gridGap = 12;
  const cardWidth = Math.floor((contentWidth - gridGap) / 2);

  const filteredCities = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) {
      return cities;
    }

    return cities.filter((city) => city.name.toLowerCase().includes(term));
  }, [cities, searchQuery]);

  const handleCityPress = (city: AppointmentCity) => {
    if (city.status === 'unavailable') {
      setSelectedCity(city);
      setNoSlotsFlowVisible(true);
      return;
    }

    setSelectedCity(city);
    setModalVisible(true);
  };

  const isLoading =
    (centersQuery.isLoading || countryCalendarQuery.isLoading) &&
    liveCities.length === 0;

  return (
    <>
      <OnboardingShell
        title="Find an appointment slot."
        subtitle="We'll search and notify you when slot available."
        subtitleClassName="text-[15px] leading-6 text-[#737780]"
        stepLabel={appointmentSlot.stepLabel}
        currentStep={appointmentSlot.currentStep}
        totalSteps={appointmentSlot.totalSteps}
        footerPinnedToBottom
        onBack={() => router.back()}
        onSkip={() => {
          setAppointment(null);
          router.push('/onboarding/upload-passport');
        }}
      >
        <View className="mb-4 flex-row items-center rounded-2xl border border-[#e8ecf5] bg-[#fafbff] px-3">
          <Ionicons name="search" size={18} color="#8ea0cb" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search City"
            placeholderTextColor="#8ea0cb"
            autoCapitalize="words"
            autoCorrect={false}
            className="ml-2 flex-1 py-3.5 text-[15px] text-ink"
          />
        </View>

        {isLoading ? (
          <View className="items-center justify-center py-16">
            <ActivityIndicator color="#386EFF" />
            <Text className="mt-3 text-[13px] text-[#8c95ac]">
              Loading available centers…
            </Text>
          </View>
        ) : filteredCities.length === 0 ? (
          <View className="items-center justify-center px-4 py-16">
            <Ionicons name="business-outline" size={36} color="#c5cddd" />
            <Text className="mt-3 text-center text-[15px] font-semibold text-ink">
              No visa centers found
            </Text>
            <Text className="mt-2 text-center text-[13px] leading-5 text-[#8c95ac]">
              We don’t have application centers for{' '}
              {destinationCountry?.name ??
                guideCountry?.name ??
                'this destination'}{' '}
              from {fromCountryLabel} yet. You can skip and we’ll search for a
              slot later.
            </Text>
          </View>
        ) : (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              rowGap: gridGap,
              columnGap: gridGap,
            }}
          >
            {filteredCities.map((city) => (
              <View key={city.id} style={{ width: cardWidth }}>
                <AppointmentCityCard
                  city={city}
                  onPress={() => handleCityPress(city)}
                />
              </View>
            ))}
          </View>
        )}
      </OnboardingShell>

      <VfsAppointmentModal
        visible={modalVisible}
        city={selectedCity}
        destinationCountryCode={destinationCode}
        residencyCountryCode={residencyCode}
        onClose={() => {
          setModalVisible(false);
          setSelectedCity(null);
        }}
        onContinue={(payload) => {
          const city =
            cities.find((item) => item.id === payload.cityId) ?? selectedCity;
          const labels = formatAppointmentLabels(payload.date, payload.timing);

          if (city) {
            setAppointment({
              cityId: city.id,
              cityName: city.name,
              dateIso: payload.date.toISOString(),
              ...labels,
            });
          }

          setModalVisible(false);
          setSelectedCity(null);
          router.push('/onboarding/upload-passport');
        }}
      />

      <NoSlotsAvailableFlow
        visible={noSlotsFlowVisible}
        city={selectedCity}
        onClose={() => {
          setNoSlotsFlowVisible(false);
          setSelectedCity(null);
        }}
        onFindSlotContinue={() => {
          setNoSlotsFlowVisible(false);
          setSelectedCity(null);
          router.push('/onboarding/upload-passport');
        }}
        onExploreAfterSuccess={() => {
          router.push('/(tabs)/home');
        }}
      />
    </>
  );
}
