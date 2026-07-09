import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { HomeIcon } from '@/features/home/components/home-icon';
import { scaleHomeSize } from '@/features/home/constants/homeLayout';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import { returnToSlotsTabScreen } from '@/features/slots/utils/navigateToSlotsTab';

type TravelDocumentationChoice = 'yes' | 'no';

const OPTIONS: {
  id: TravelDocumentationChoice;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'yes',
    title: 'Yes show me the services',
    subtitle: "i'd like to add travel documentation services",
  },
  {
    id: 'no',
    title: 'No thanks, Continue',
    subtitle: "I don't need any extra service",
  },
];

function OptionCard({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.optionCard, selected && styles.optionCardSelected]}
    >
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
      <View style={styles.optionCopy}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionSubtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

export function PrepareVisaAppointmentScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { prepareVisaAppointment } = useOnboardingFlowConfig();
  const isSlotBooking = useSlotBookingStore((state) => state.isActive);
  const selectedPackage = useSlotBookingStore((state) => state.selectedPackage);
  const setWantsTravelDocumentation = useSlotBookingStore(
    (state) => state.setWantsTravelDocumentation,
  );

  const [choice, setChoice] = useState<TravelDocumentationChoice>('yes');
  const illustrationSize = useMemo(() => scaleHomeSize(width, 200), [width]);

  useEffect(() => {
    if (!isSlotBooking || selectedPackage !== 'appointment_slot') {
      returnToSlotsTabScreen(router);
    }
  }, [isSlotBooking, router, selectedPackage]);

  const handleContinue = () => {
    const wantsTravelDocumentation = choice === 'yes';
    setWantsTravelDocumentation(wantsTravelDocumentation);

    if (wantsTravelDocumentation) {
      router.push('/onboarding/travel-services');
      return;
    }

    router.push('/slots/review-slot-booking-pay');
  };

  if (!isSlotBooking || selectedPackage !== 'appointment_slot') {
    return null;
  }

  return (
    <OnboardingShell
      title="Prepare for your Visa Appointment"
      stepLabel={prepareVisaAppointment.stepLabel}
      currentStep={prepareVisaAppointment.currentStep}
      totalSteps={prepareVisaAppointment.totalSteps}
      footerPinnedToBottom
      onBack={() => router.back()}
      footer={
        <Button label="Continue" variant="primary" onPress={handleContinue} />
      }
    >
      <View style={styles.content}>
        <View style={styles.illustration}>
          <HomeIcon
            name="document-readiness"
            width={illustrationSize}
            height={illustrationSize}
          />
        </View>

        <Text style={styles.questionTitle}>
          Need help with your travel documentation ?
        </Text>
        <Text style={styles.questionSubtitle}>
          These services help make sure you have everything ready for a smooth
          visa process.
        </Text>

        <View style={styles.options}>
          {OPTIONS.map((option) => (
            <OptionCard
              key={option.id}
              title={option.title}
              subtitle={option.subtitle}
              selected={choice === option.id}
              onPress={() => setChoice(option.id)}
            />
          ))}
        </View>
      </View>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
  },
  illustration: {
    marginBottom: 24,
  },
  questionTitle: {
    width: '100%',
    fontSize: 24,
    lineHeight: 32,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    textAlign: 'center',
    marginBottom: 10,
  },
  questionSubtitle: {
    width: '100%',
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    textAlign: 'center',
    marginBottom: 24,
  },
  options: {
    width: '100%',
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  optionCardSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#F3F7FF',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d5dced',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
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
  optionCopy: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
});
