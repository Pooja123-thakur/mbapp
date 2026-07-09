import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useApplicationNavigation } from '@/features/application/hooks/useApplicationNavigation';
import { useApplicationFormStore } from '@/features/application/store/applicationFormStore';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { persistPaidHomeApplication } from '@/features/home/store/homeApplicationStore';
import { ConfettiCelebration } from '@/features/onboarding/components/confetti-celebration';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { PaymentSuccessAnimation } from '@/features/onboarding/components/payment-success-animation';
import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';

import SlotBookingPaymentSuccessIcon from '../../../../assets/slots/slot-booking-payment-success.svg';

type WhatsNextStep = {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  status: 'done' | 'next' | 'pending';
};

const WHATS_NEXT_STEPS: WhatsNextStep[] = [
  {
    id: 'profile',
    title: 'Profile Completed',
    description: 'Your profile is set up and verified.',
    icon: 'person-outline',
    status: 'done',
  },
  {
    id: 'identity',
    title: 'Identity Form',
    description: 'Submit your identity documents for verification.',
    icon: 'document-text-outline',
    status: 'next',
  },
  {
    id: 'travel-history',
    title: 'Travel History',
    description: 'Fill in your previous travel records.',
    icon: 'airplane-outline',
    status: 'pending',
  },
  {
    id: 'stay',
    title: 'Stay Details',
    description: 'Provide your accommodation details.',
    icon: 'calendar-outline',
    status: 'pending',
  },
  {
    id: 'documents',
    title: 'Documents',
    description: 'Upload all required supporting documents.',
    icon: 'folder-outline',
    status: 'pending',
  },
  {
    id: 'review',
    title: 'Review & Submit',
    description: 'Review everything and submit your application.',
    icon: 'clipboard-outline',
    status: 'pending',
  },
];

function createApplicationId(alpha2: string | undefined): string {
  const prefix = (alpha2 ?? 'FR').toUpperCase();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${suffix}`;
}

export function ApplicationCreatedScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { goToHome } = useAuthNavigation();
  const { openApplicationFlow } = useApplicationNavigation();
  const tripType = useOnboardingStore((s) => s.tripType);
  const destinationCountry = useOnboardingStore((s) => s.destinationCountry);
  const guideCountry = useOnboardingStore((s) => s.guideCountry);

  const [phase, setPhase] = useState<'processing' | 'content'>('processing');
  const [showConfetti, setShowConfetti] = useState(false);

  const country = guideCountry ?? destinationCountry;
  const countryName = country?.name ?? 'Spain';
  const visaTypeLabel =
    tripType === 'multi' ? 'Multi-Country Visa' : 'Schengen Visa';

  const applicationId = useMemo(
    () => createApplicationId(country?.alpha2),
    [country?.alpha2],
  );

  const persistActiveApplication = useCallback(() => {
    useApplicationFormStore.getState().resetApplicationForm();
    persistPaidHomeApplication(applicationId);
  }, [applicationId]);

  useEffect(() => {
    if (phase !== 'content') {
      return;
    }

    persistActiveApplication();
  }, [persistActiveApplication, phase]);

  const handleGoHome = () => {
    persistActiveApplication();
    useOnboardingStore.getState().completeOnboarding();
    goToHome();
  };

  const handleContinueApplication = () => {
    persistActiveApplication();
    useOnboardingStore.getState().completeOnboarding();
    openApplicationFlow();
  };

  const compact = width < 360;

  const handleCopyApplicationId = () => {
    toast.success(`Application ID copied: ${applicationId}`);
  };

  if (phase === 'processing') {
    return (
      <SafeAreaView style={styles.processingSafeArea}>
        <View style={styles.processingContent}>
          <PaymentSuccessAnimation
            onComplete={() => {
              setShowConfetti(true);
              setPhase('content');
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View entering={FadeInDown.duration(420)} style={styles.hero}>
          <SlotBookingPaymentSuccessIcon
            width={width < 360 ? 72 : 80}
            height={width < 360 ? 72 : 80}
            style={{ marginBottom: 16 }}
          />
          <Text style={[styles.heroTitle, compact && styles.heroTitleCompact]}>
            Application Created Successfully!
          </Text>
          <Text style={styles.heroSubtitle}>
            Your visa application has been created.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(420)}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={styles.summaryTitleRow}>
                {country ? (
                  <CountryFlag alpha2={country.alpha2} size="sm" />
                ) : null}
                <Text style={styles.summaryTitle}>{countryName} Visa</Text>
              </View>
              <View style={styles.visaBadge}>
                <Text style={styles.visaBadgeText}>{visaTypeLabel}</Text>
              </View>
            </View>

            <View style={styles.summaryMetaRow}>
              <View style={styles.summaryMetaCol}>
                <Text style={styles.metaLabel}>Application ID</Text>
                <View style={styles.applicationIdRow}>
                  <Text style={styles.metaValue}>{applicationId}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Copy application ID"
                    onPress={() => void handleCopyApplicationId()}
                    hitSlop={8}
                  >
                    <Ionicons name="copy-outline" size={16} color="#386EFF" />
                  </Pressable>
                </View>
              </View>

              <View style={styles.summaryMetaCol}>
                <Text style={styles.metaLabel}>Status</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusBadgeText}>
                    Application Created
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.formsAlert}>
              <View style={styles.formsAlertIcon}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#FF6B00"
                />
              </View>
              <View style={styles.formsAlertCopy}>
                <Text style={styles.formsAlertTitle}>5 Forms Remaining</Text>
                <Text style={styles.formsAlertSubtitle}>
                  Complete the remaining forms to submit your application.
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(420)}>
          <Text style={styles.sectionTitle}>What&apos;s Next?</Text>
          <WhatsNextStepsCard steps={WHATS_NEXT_STEPS} />
        </Animated.View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <Button
          label="Continue Application"
          rightIcon="arrow-forward"
          onPress={handleContinueApplication}
        />
        <Button label="Go to Home" variant="outline" onPress={handleGoHome} />
        <Pressable
          accessibilityRole="button"
          onPress={() => toast.info('Summary download will be available soon.')}
          style={styles.downloadLink}
        >
          <Text style={styles.downloadLinkText}>Download Summary</Text>
          <Ionicons name="download-outline" size={16} color="#386EFF" />
        </Pressable>
      </View>

      <ConfettiCelebration
        active={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />
    </SafeAreaView>
  );
}

const STEP_ROW_MIN_HEIGHT = 72;
const STEP_ROW_GAP = 28;
const RAIL_BAR_WIDTH = 28;
const ACTIVE_RAIL_STEPS = 2;

function getRailIconColor(
  index: number,
  total: number,
  status: WhatsNextStep['status'],
) {
  if (index === total - 1 && status === 'pending') {
    return '#B8C4E0';
  }

  if (index < ACTIVE_RAIL_STEPS) {
    return '#FFFFFF';
  }

  return '#386EFF';
}

function WhatsNextStepsCard({ steps }: { steps: WhatsNextStep[] }) {
  const railBarHeight =
    steps.length * STEP_ROW_MIN_HEIGHT + (steps.length - 1) * STEP_ROW_GAP;
  const activeRailHeight =
    ACTIVE_RAIL_STEPS * STEP_ROW_MIN_HEIGHT +
    (ACTIVE_RAIL_STEPS - 1) * STEP_ROW_GAP;

  return (
    <View style={styles.stepsCard}>
      <View style={styles.stepsLayout}>
        <View style={[styles.railColumn, { height: railBarHeight }]}>
          <View style={[styles.railBar, { height: railBarHeight }]}>
            <View
              style={[styles.railBarActive, { height: activeRailHeight }]}
            />
            <View style={styles.railBarInactive} />
          </View>

          {steps.map((step, index) => (
            <View
              key={step.id}
              style={[
                styles.railIconSlot,
                { top: index * (STEP_ROW_MIN_HEIGHT + STEP_ROW_GAP) },
              ]}
            >
              <Ionicons
                name={step.icon}
                size={16}
                color={getRailIconColor(index, steps.length, step.status)}
              />
            </View>
          ))}
        </View>

        <View style={styles.stepsList}>
          {steps.map((step, index) => (
            <WhatsNextStepRow
              key={step.id}
              step={step}
              isLast={index === steps.length - 1}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

function WhatsNextStepRow({
  step,
  isLast,
}: {
  step: WhatsNextStep;
  isLast: boolean;
}) {
  const isDone = step.status === 'done';
  const isNext = step.status === 'next';
  const isPending = step.status === 'pending';
  const isFaded = isLast && isPending;

  return (
    <View
      style={[
        styles.stepRow,
        { minHeight: STEP_ROW_MIN_HEIGHT },
        !isLast && { marginBottom: STEP_ROW_GAP },
      ]}
    >
      <View style={styles.stepCopy}>
        <View style={styles.stepTitleRow}>
          <Text
            style={[
              styles.stepTitle,
              isDone && styles.stepTitleDone,
              isNext && styles.stepTitleNext,
              isPending && !isFaded && styles.stepTitlePending,
              isFaded && styles.stepTitleFaded,
            ]}
          >
            {step.title}
          </Text>
          {isDone ? <Text style={styles.stepBadgeDone}>Done</Text> : null}
          {isNext ? (
            <View style={styles.stepBadgeNext}>
              <Text style={styles.stepBadgeNextText}>Next Step</Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[
            styles.stepDescription,
            isDone && styles.stepDescriptionDone,
            isNext && styles.stepDescriptionNext,
            isPending && !isFaded && styles.stepDescriptionPending,
            isFaded && styles.stepDescriptionFaded,
          ]}
        >
          {step.description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  processingSafeArea: {
    flex: 1,
    backgroundColor: ONBOARDING_LAYOUT.summaryScreenBackground,
  },
  processingContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  safeArea: {
    flex: 1,
    backgroundColor: ONBOARDING_LAYOUT.summaryScreenBackground,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 18,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  heroTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  heroTitleCompact: {
    fontSize: 21,
    lineHeight: 28,
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#8c95ac',
    textAlign: 'center',
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 18,
    backgroundColor: '#fff',
    padding: 16,
    shadowColor: '#1a2744',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  summaryHeader: {
    gap: 8,
    marginBottom: 14,
  },
  summaryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  visaBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#eef3ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  visaBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#386EFF',
  },
  summaryMetaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryMetaCol: {
    flex: 1,
    gap: 6,
  },
  metaLabel: {
    fontSize: 12,
    color: '#8c95ac',
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  applicationIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#e8f7ee',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1f9d55',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e8ecf5',
    marginVertical: 14,
  },
  formsAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  formsAlertIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formsAlertCopy: {
    flex: 1,
    gap: 4,
  },
  formsAlertTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  formsAlertSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: '#8c95ac',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 14,
  },
  stepsCard: {
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 20,
    backgroundColor: '#fff',
    paddingVertical: 22,
    paddingRight: 16,
    paddingLeft: 14,
  },
  stepsLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  railColumn: {
    width: RAIL_BAR_WIDTH,
    marginRight: 12,
    position: 'relative',
  },
  railBar: {
    width: RAIL_BAR_WIDTH,
    borderRadius: RAIL_BAR_WIDTH / 2,
    overflow: 'hidden',
  },
  railBarActive: {
    backgroundColor: '#386EFF',
  },
  railBarInactive: {
    flex: 1,
    backgroundColor: '#E8EEFF',
  },
  railIconSlot: {
    position: 'absolute',
    left: 0,
    width: RAIL_BAR_WIDTH,
    height: STEP_ROW_MIN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepsList: {
    flex: 1,
    paddingTop: 2,
  },
  stepRow: {
    justifyContent: 'center',
  },
  stepCopy: {
    flex: 1,
    gap: 5,
    justifyContent: 'center',
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5c6478',
  },
  stepTitleDone: {
    fontWeight: '600',
    color: '#6B7280',
  },
  stepTitleNext: {
    fontWeight: '700',
    color: '#111827',
  },
  stepTitlePending: {
    fontWeight: '700',
    color: '#1F2937',
  },
  stepTitleFaded: {
    fontWeight: '600',
    color: '#C9D1E0',
  },
  stepBadgeDone: {
    fontSize: 13,
    fontWeight: '600',
    color: '#386EFF',
  },
  stepBadgeNext: {
    borderRadius: 999,
    backgroundColor: '#E8EEFF',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  stepBadgeNextText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#386EFF',
  },
  stepDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: '#9AA3B5',
  },
  stepDescriptionDone: {
    color: '#A0A8BA',
  },
  stepDescriptionNext: {
    color: '#5C6478',
  },
  stepDescriptionPending: {
    color: '#9AA3B5',
  },
  stepDescriptionFaded: {
    color: '#C9D1E0',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E8ECF5',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 14,
    gap: 10,
  },
  downloadLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  downloadLinkText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
