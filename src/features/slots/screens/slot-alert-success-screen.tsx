import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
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

import { BackButton } from '@/components/ui/back-button';
import { Button } from '@/components/ui/button';
import { FocusStatusBar } from '@/components/ui/focus-status-bar';
import { PaymentSuccessAnimation } from '@/features/onboarding/components/payment-success-animation';
import { ConfettiRiseLineCelebration } from '@/features/slots/components/confetti-rise-line-celebration';
import {
  computeSlotAlertExpiresAt,
  formatSlotAlertChannels,
  formatSlotAlertExpiryDate,
  formatSlotAlertPlanLabel,
  formatSlotAlertStartedAt,
  formatSlotAlertTimingLabel,
  getSlotAlertTrialDays,
  resolveSlotAlertFlowFooterTopPadding,
  resolveSlotAlertFlowScrollPadding,
  scaleSlotAlertFlowSize,
} from '@/features/slots/constants/slotAlertFlow';
import { resolveSlotsHorizontalPadding } from '@/features/slots/constants/slotsLayout';
import { useSlotAlertFlowStore } from '@/features/slots/store/slotAlertFlowStore';
import { navigateToSlotsTab } from '@/features/slots/utils/navigateToSlotsTab';

function SummaryRow({
  icon,
  label,
  value,
  width,
  showDivider = true,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  width: number;
  showDivider?: boolean;
}) {
  return (
    <>
      <View style={styles.summaryRow}>
        <View
          style={[
            styles.summaryIconWrap,
            {
              width: scaleSlotAlertFlowSize(width, 32),
              height: scaleSlotAlertFlowSize(width, 32),
              borderRadius: scaleSlotAlertFlowSize(width, 16),
            },
          ]}
        >
          <Ionicons name={icon} size={16} color="#386EFF" />
        </View>
        <View style={styles.summaryCopy}>
          <Text
            style={[
              styles.summaryLabel,
              { fontSize: scaleSlotAlertFlowSize(width, 11) },
            ]}
          >
            {label}
          </Text>
          <Text
            style={[
              styles.summaryValue,
              { fontSize: scaleSlotAlertFlowSize(width, 13) },
            ]}
            numberOfLines={2}
          >
            {value}
          </Text>
        </View>
      </View>
      {showDivider ? <View style={styles.summaryDivider} /> : null}
    </>
  );
}

export function SlotAlertSuccessScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const context = useSlotAlertFlowStore((state) => state.context);
  const preferredTiming = useSlotAlertFlowStore(
    (state) => state.preferredTiming,
  );
  const emailAlerts = useSlotAlertFlowStore((state) => state.emailAlerts);
  const pushAlerts = useSlotAlertFlowStore((state) => state.pushAlerts);
  const selectedPlanId = useSlotAlertFlowStore((state) => state.selectedPlanId);
  const startedAtIso = useSlotAlertFlowStore((state) => state.startedAt);

  const [phase, setPhase] = useState<'processing' | 'content'>('processing');
  const [showConfetti, setShowConfetti] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const startedAt = useMemo(
    () => (startedAtIso ? new Date(startedAtIso) : new Date()),
    [startedAtIso],
  );
  const expiresAt = useMemo(
    () => computeSlotAlertExpiresAt(startedAt, selectedPlanId),
    [selectedPlanId, startedAt],
  );
  const trialDays = getSlotAlertTrialDays(selectedPlanId);
  const footerBottomPad = Math.max(insets.bottom, 12);
  const isCompactLayout = width < 360;

  const finishToSlots = (tab: 'slot-alerts' | 'available') => {
    setIsLeaving(true);
    navigateToSlotsTab(router, tab, { clearAlertFlow: true });
  };

  if (!isLeaving && (!context || !startedAtIso)) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FocusStatusBar style="dark" />
        <View
          style={[
            styles.missingState,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <BackButton
            onPress={() => finishToSlots('slot-alerts')}
            className="mb-0"
          />
          <Text style={styles.missingTitle}>Success details unavailable</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (phase === 'processing') {
    return (
      <SafeAreaView style={styles.processingSafeArea}>
        <FocusStatusBar style="dark" />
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
      <FocusStatusBar style="dark" />

      <View style={[styles.topBar, { paddingHorizontal: horizontalPadding }]}>
        <BackButton
          onPress={() => finishToSlots('slot-alerts')}
          className="mb-0"
        />
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: resolveSlotAlertFlowScrollPadding(width),
          },
        ]}
      >
        <Animated.View entering={FadeInDown.duration(420)} style={styles.hero}>
          <View
            style={[
              styles.heroIcon,
              {
                width: scaleSlotAlertFlowSize(width, 72),
                height: scaleSlotAlertFlowSize(width, 72),
                borderRadius: scaleSlotAlertFlowSize(width, 36),
              },
            ]}
          >
            <Ionicons
              name="checkmark"
              size={scaleSlotAlertFlowSize(width, 34)}
              color="#fff"
            />
          </View>
          <Text
            style={[
              styles.heroTitle,
              isCompactLayout && styles.heroTitleCompact,
              { fontSize: scaleSlotAlertFlowSize(width, 22) },
            ]}
          >
            You&apos;re All Set!
          </Text>
          <Text
            style={[
              styles.heroSubtitle,
              { fontSize: scaleSlotAlertFlowSize(width, 14) },
            ]}
          >
            We&apos;ve started monitoring for {context.countryName} visa and
            your {trialDays} days trial period will expire on{' '}
            {formatSlotAlertExpiryDate(expiresAt)}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(420)}>
          <View
            style={[
              styles.summaryCard,
              { padding: scaleSlotAlertFlowSize(width, 14) },
            ]}
          >
            <SummaryRow
              icon="checkmark-circle-outline"
              label="Monitoring center"
              value={context.vfsCenterBadgeLabel}
              width={width}
            />
            <SummaryRow
              icon="time-outline"
              label="Preferred Time"
              value={formatSlotAlertTimingLabel(preferredTiming)}
              width={width}
            />
            <SummaryRow
              icon="notifications-outline"
              label="Alert on"
              value={formatSlotAlertChannels(emailAlerts, pushAlerts)}
              width={width}
            />
            <SummaryRow
              icon="calendar-outline"
              label="Plan"
              value={formatSlotAlertPlanLabel(selectedPlanId)}
              width={width}
            />
            <SummaryRow
              icon="time-outline"
              label="Started At"
              value={formatSlotAlertStartedAt(startedAt)}
              width={width}
            />
            <SummaryRow
              icon="time-outline"
              label="Expired at"
              value={formatSlotAlertExpiryDate(expiresAt)}
              width={width}
              showDivider={false}
            />
          </View>
        </Animated.View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: footerBottomPad,
            paddingTop: resolveSlotAlertFlowFooterTopPadding(width),
          },
        ]}
      >
        <Button
          label="Go to my Alerts"
          variant="primary"
          onPress={() => finishToSlots('slot-alerts')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => finishToSlots('available')}
          style={styles.secondaryButton}
        >
          <Text
            style={[
              styles.secondaryButtonText,
              { fontSize: scaleSlotAlertFlowSize(width, 14) },
            ]}
          >
            Explore other Centers
          </Text>
        </Pressable>
      </View>

      <ConfettiRiseLineCelebration
        active={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  processingSafeArea: {
    flex: 1,
    backgroundColor: '#FBFBFB',
  },
  processingContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FBFBFB',
  },
  topBar: {
    paddingBottom: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  heroIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4ABC40',
    marginBottom: 16,
    shadowColor: '#4ABC40',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  heroTitle: {
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    lineHeight: 30,
  },
  heroTitleCompact: {
    lineHeight: 28,
  },
  heroSubtitle: {
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  summaryCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    flexShrink: 0,
  },
  summaryCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  summaryLabel: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  summaryValue: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#EEF1F6',
    marginVertical: 12,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E8ECF5',
    backgroundColor: '#fff',
    gap: 10,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#386EFF',
    paddingVertical: 14,
    backgroundColor: '#fff',
  },
  secondaryButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  missingState: {
    flex: 1,
    paddingTop: 8,
    gap: 16,
  },
  missingTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    fontSize: 18,
  },
});
