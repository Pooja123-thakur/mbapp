import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { DestinationCarousel } from '@/features/onboarding/components/destination-carousel';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { VisaApplicationSheet } from '@/features/onboarding/components/visa-application-sheet';
import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import { getVisaDestinationsWithImages } from '@/features/onboarding/constants/visaDestinations';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { filterVisaDestinationsByQuery } from '@/features/onboarding/hooks/useVisaDestinations';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import type { VisaDestinationOptionWithImage } from '@/features/onboarding/types/visaDestination';
import {
  parseDateKey,
  toDateKey,
} from '@/features/onboarding/utils/formatTravelDateRange';

export function DestinationSelectionScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const { width: screenWidth } = useWindowDimensions();
  const { destinationSelection } = useOnboardingFlowConfig();
  const destinationCountry = useOnboardingStore(
    (state) => state.destinationCountry,
  );
  const tripType = useOnboardingStore((state) => state.tripType);
  const travelStart = useOnboardingStore((state) => state.travelStart);
  const travelEnd = useOnboardingStore((state) => state.travelEnd);
  const setDestinationCountry = useOnboardingStore(
    (state) => state.setDestinationCountry,
  );
  const setGuideCountry = useOnboardingStore((state) => state.setGuideCountry);
  const setTripDetails = useOnboardingStore((state) => state.setTripDetails);

  const [searchQuery, setSearchQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [selectedDestinationId, setSelectedDestinationId] = useState<
    string | null
  >(null);
  const [visaSheetVisible, setVisaSheetVisible] = useState(false);

  const hardcodedDestinations = useMemo(
    () => getVisaDestinationsWithImages(),
    [],
  );

  const destinations = useMemo(
    () => filterVisaDestinationsByQuery(hardcodedDestinations, searchQuery),
    [hardcodedDestinations, searchQuery],
  );

  useEffect(() => {
    if (destinations.length > 0) {
      setFocusedIndex(Math.floor(destinations.length / 2));
      setSelectedDestinationId(null);
    }
  }, [destinations]);

  useEffect(() => {
    if (!selectedDestinationId) {
      return;
    }

    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 120);

    return () => clearTimeout(timer);
  }, [selectedDestinationId]);

  const handleCenterCardSelect = (
    destination: VisaDestinationOptionWithImage,
  ) => {
    setSelectedDestinationId(destination.id);
    setDestinationCountry(destination.country);
  };

  const handleStartApplication = () => {
    if (!selectedDestinationId) {
      return;
    }

    setVisaSheetVisible(true);
  };

  const handleVisaSheetContinue = (payload: {
    tripType: 'single' | 'multi';
    travelStart: Date;
    travelEnd: Date;
    guideCountry: { name: string; alpha2: string };
    schengenLegs: {
      country: { name: string; alpha2: string };
      travelStart: Date;
      travelEnd: Date;
    }[];
  }) => {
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
    <OnboardingShell
      scrollRef={scrollRef}
      title="Where Would you like to Begin ?"
      subtitle="Choose the option that best matches your travel goals."
      stepLabel={destinationSelection.stepLabel}
      currentStep={destinationSelection.currentStep}
      totalSteps={destinationSelection.totalSteps}
      footerTopGap={16}
      onBack={() => router.back()}
      onSkip={() => router.push('/onboarding/upload-passport')}
      footer={
        selectedDestinationId ? (
          <Button
            label="Start My visa Application"
            variant="primary"
            onPress={handleStartApplication}
          />
        ) : null
      }
    >
      <View className="mb-5 flex-row items-center gap-2">
        <View className="min-w-0 flex-1 flex-row items-center rounded-xl border border-[#d7def4] bg-white px-3">
          <Ionicons name="search" size={16} color="#9aa6c7" />
          <TextInput
            value={searchQuery}
            onChangeText={(value) => {
              setSearchQuery(value);
              setSelectedDestinationId(null);
            }}
            placeholder="Search destination country..."
            placeholderTextColor="#9aa6c7"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            style={{
              flex: 1,
              paddingVertical: 12,
              fontSize: 14,
              color: '#1a1a2e',
            }}
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => {
                setSearchQuery('');
                setSelectedDestinationId(null);
              }}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={16} color="#9aa6c7" />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filter destinations"
          className="h-12 w-12 items-center justify-center rounded-xl border border-[#d7def4] bg-white active:bg-[#f8faff]"
        >
          <Ionicons name="options-outline" size={18} color="#5b6bff" />
        </Pressable>
      </View>

      {destinations.length === 0 ? (
        <Text className="py-8 text-center text-sm text-ink-muted">
          No destinations found
        </Text>
      ) : (
        <View
          style={{
            marginHorizontal: -ONBOARDING_LAYOUT.horizontalPadding,
            width: screenWidth,
          }}
        >
          <DestinationCarousel
            key={destinations.map((destination) => destination.id).join('-')}
            destinations={destinations}
            focusedIndex={Math.min(focusedIndex, destinations.length - 1)}
            selectedDestinationId={selectedDestinationId}
            onFocusedIndexChange={setFocusedIndex}
            onCenterCardSelect={handleCenterCardSelect}
          />
        </View>
      )}

      <VisaApplicationSheet
        visible={visaSheetVisible}
        country={destinationCountry}
        initialTripType={tripType}
        initialTravelStart={travelStart ? parseDateKey(travelStart) : null}
        initialTravelEnd={travelEnd ? parseDateKey(travelEnd) : null}
        onClose={() => setVisaSheetVisible(false)}
        onPrimaryCountryChange={setDestinationCountry}
        onContinue={handleVisaSheetContinue}
      />
    </OnboardingShell>
  );
}
