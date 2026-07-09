import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import { resetOnboardingProgress } from '@/features/onboarding/utils/resetOnboardingSession';
import {
  getSlotServicePackage,
  SLOT_SERVICE_PACKAGES,
  type SlotServicePackage,
  type SlotServicePackageId,
} from '@/features/slots/constants/slotServicePackages';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import { returnToSlotsTabScreen } from '@/features/slots/utils/navigateToSlotsTab';

function ServiceRadio({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radio, selected && styles.radioSelected]}>
      {selected ? <View style={styles.radioDot} /> : null}
    </View>
  );
}

function FeatureRow({
  label,
  highlight,
  useBlueCheck,
}: {
  label: string;
  highlight?: string;
  useBlueCheck?: boolean;
}) {
  return (
    <View style={styles.featureRow}>
      <Ionicons
        name="checkmark"
        size={14}
        color={useBlueCheck ? '#386EFF' : '#1f9d55'}
      />
      <Text style={styles.featureText}>
        {label}
        {highlight ? (
          <Text style={styles.featureHighlight}> {highlight}</Text>
        ) : null}
      </Text>
    </View>
  );
}

function PackageCard({
  pkg,
  selected,
  onSelect,
}: {
  pkg: SlotServicePackage;
  selected: boolean;
  onSelect: () => void;
}) {
  const showBanner = selected;

  return (
    <View style={styles.packageWrap}>
      {showBanner ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{pkg.bannerText}</Text>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        onPress={onSelect}
        style={[
          styles.packageCard,
          selected && styles.packageCardSelected,
          showBanner && styles.packageCardWithBanner,
        ]}
      >
        <View style={styles.packageHeader}>
          <Text style={styles.packageTitle}>{pkg.title}</Text>
          <ServiceRadio selected={selected} />
        </View>

        <Text style={styles.startFromLabel}>Start from</Text>
        <Text style={styles.priceText}>
          ${pkg.price}
          <Text style={styles.priceSuffix}> /person</Text>
        </Text>

        <Text style={styles.packageDescription}>{pkg.description}</Text>

        <Text style={styles.featuresTitle}>Features Included:</Text>
        <View style={styles.featuresList}>
          {pkg.features.map((feature) => (
            <FeatureRow
              key={feature.label}
              label={feature.label}
              highlight={feature.highlight}
              useBlueCheck={pkg.id === 'complete_visa'}
            />
          ))}
        </View>
      </Pressable>
    </View>
  );
}

export function ChooseSlotServiceScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { chooseService } = useOnboardingFlowConfig();
  const selectedSlot = useSlotBookingStore((state) => state.selectedSlot);
  const storedPackage = useSlotBookingStore((state) => state.selectedPackage);
  const setSelectedPackage = useSlotBookingStore(
    (state) => state.setSelectedPackage,
  );
  const clearBooking = useSlotBookingStore((state) => state.clearBooking);
  const setAppointment = useVisaApplicationStore(
    (state) => state.setAppointment,
  );
  const setServices = useVisaApplicationStore((state) => state.setServices);
  const services = useVisaApplicationStore((state) => state.services);
  const setFlow = useOnboardingStore((state) => state.setFlow);
  const beginOnboarding = useOnboardingStore((state) => state.beginOnboarding);
  const setGuideCountry = useOnboardingStore((state) => state.setGuideCountry);
  const setDestinationCountry = useOnboardingStore(
    (state) => state.setDestinationCountry,
  );

  const [selectedPackageId, setSelectedPackageId] =
    useState<SlotServicePackageId>(storedPackage ?? 'appointment_slot');

  const selectedPackage = useMemo(
    () => getSlotServicePackage(selectedPackageId),
    [selectedPackageId],
  );

  const contentBottomPadding = width < 360 ? 12 : 16;

  useEffect(() => {
    if (!selectedSlot) {
      returnToSlotsTabScreen(router);
    }
  }, [router, selectedSlot]);

  const handleSelectPackage = (packageId: SlotServicePackageId) => {
    setSelectedPackageId(packageId);
    setSelectedPackage(packageId);
  };

  const handleContinue = () => {
    if (!selectedSlot) {
      return;
    }

    setSelectedPackage(selectedPackageId);
    setServices({
      ...services,
      completePackage: selectedPackageId === 'complete_visa',
      flight: false,
      hotel: false,
      insurance: false,
      packageDealId: null,
    });
    setAppointment({
      cityId: selectedSlot.id,
      cityName: selectedSlot.vacLabel.replace(/^VAC\s*:\s*/i, '').trim(),
      dateIso: new Date().toISOString(),
      dateLabel: selectedSlot.earliestDateLabel,
      dayLabel: '',
      timeLabel: '',
      timingPeriod: 'anytime',
    });
    if (selectedPackageId === 'complete_visa') {
      resetOnboardingProgress();
      beginOnboarding();
      setFlow('visa_preparation');
      router.push('/onboarding/destination');
      return;
    }

    setGuideCountry({
      name: selectedSlot.countryName,
      alpha2: selectedSlot.alpha2,
    });
    setDestinationCountry({
      name: selectedSlot.countryName,
      alpha2: selectedSlot.alpha2,
    });

    router.push('/onboarding/upload-passport');
  };

  const handleBack = () => {
    clearBooking();
    router.back();
  };

  return (
    <OnboardingShell
      title="Choose your Service"
      stepLabel={chooseService.stepLabel}
      currentStep={chooseService.currentStep}
      totalSteps={chooseService.totalSteps}
      footerPinnedToBottom
      onBack={handleBack}
      footer={
        <Button
          label={selectedPackage.ctaLabel}
          variant="primary"
          onPress={handleContinue}
        />
      }
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: contentBottomPadding, gap: 16 }}
      >
        {SLOT_SERVICE_PACKAGES.map((pkg) => (
          <PackageCard
            key={pkg.id}
            pkg={pkg}
            selected={selectedPackageId === pkg.id}
            onSelect={() => handleSelectPackage(pkg.id)}
          />
        ))}
      </ScrollView>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  packageWrap: {
    gap: 0,
  },
  banner: {
    backgroundColor: '#386EFF',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bannerText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
    textAlign: 'center',
  },
  packageCard: {
    borderWidth: 1,
    borderColor: '#E8ECF5',
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 16,
  },
  packageCardWithBanner: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderTopWidth: 0,
  },
  packageCardSelected: {
    borderColor: '#386EFF',
    borderWidth: 1.5,
  },
  packageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  packageTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d5dced',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#386EFF',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#386EFF',
  },
  startFromLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#386EFF',
    marginBottom: 2,
  },
  priceText: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  priceSuffix: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  packageDescription: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    marginBottom: 14,
  },
  featuresTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 10,
  },
  featuresList: {
    gap: 8,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  featureText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#4a5168',
  },
  featureHighlight: {
    color: '#386EFF',
    fontFamily: 'Inter_500Medium',
  },
});
