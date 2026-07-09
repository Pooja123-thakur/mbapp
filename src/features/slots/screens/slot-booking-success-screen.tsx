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

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { ConfettiCelebration } from '@/features/onboarding/components/confetti-celebration';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { PaymentSuccessAnimation } from '@/features/onboarding/components/payment-success-animation';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import { SlotsScallopCard } from '@/features/slots/components/slots-scallop-card';
import {
  resolveSlotBookingFlowFooterTopPadding,
  resolveSlotBookingSuccessScrollPadding,
  scaleSlotBookingFlowSize,
  SLOT_BOOKING_WHATS_NEXT_STEPS,
} from '@/features/slots/constants/slotBookingFlow';
import { resolveSlotsHorizontalPadding } from '@/features/slots/constants/slotsLayout';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import type { AppointmentSlotsTab } from '@/features/slots/types/appointmentSlots';
import { navigateToSlotsTab } from '@/features/slots/utils/navigateToSlotsTab';

import SlotBookingPaymentSuccessIcon from '../../../../assets/slots/slot-booking-payment-success.svg';

function TimelineStep({
  stepNumber,
  title,
  description,
  status,
  width,
  isLast,
}: {
  stepNumber: number;
  title: string;
  description: string;
  status: 'done' | 'active' | 'pending';
  width: number;
  isLast: boolean;
}) {
  const circleSize = scaleSlotBookingFlowSize(width, 28);

  return (
    <View style={styles.timelineStep}>
      <View style={styles.timelineRailCol}>
        <View
          style={[
            styles.timelineCircle,
            {
              width: circleSize,
              height: circleSize,
              borderRadius: circleSize / 2,
            },
            status === 'done' && styles.timelineCircleDone,
            status === 'active' && styles.timelineCircleActive,
            status === 'pending' && styles.timelineCirclePending,
          ]}
        >
          {status === 'done' ? (
            <Ionicons name="checkmark" size={14} color="#fff" />
          ) : (
            <Text
              style={[
                styles.timelineNumber,
                status === 'pending' && styles.timelineNumberPending,
              ]}
            >
              {stepNumber}
            </Text>
          )}
        </View>
        {!isLast ? (
          <View
            style={[
              styles.timelineConnector,
              status === 'pending'
                ? styles.timelineConnectorPending
                : styles.timelineConnectorActive,
            ]}
          />
        ) : null}
      </View>
      <View style={styles.timelineCopy}>
        <Text
          style={[
            styles.timelineTitle,
            { fontSize: scaleSlotBookingFlowSize(width, 14) },
            status === 'pending' && styles.timelineTitlePending,
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.timelineDescription,
            { fontSize: scaleSlotBookingFlowSize(width, 12) },
            status === 'pending' && styles.timelineDescriptionPending,
          ]}
        >
          {description}
        </Text>
      </View>
    </View>
  );
}

export function SlotBookingSuccessScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const selectedSlot = useSlotBookingStore((state) => state.selectedSlot);
  const paidAt = useSlotBookingStore((state) => state.paidAt);
  const appointment = useVisaApplicationStore((state) => state.appointment);

  const [phase, setPhase] = useState<'processing' | 'content'>('processing');
  const [showConfetti, setShowConfetti] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const appointmentDateLabel = useMemo(() => {
    return (
      appointment?.dateLabel ??
      selectedSlot?.earliestDateLabel ??
      '15 Jun 2025 (Today)'
    );
  }, [appointment?.dateLabel, selectedSlot?.earliestDateLabel]);

  const finishToSlots = (tab: AppointmentSlotsTab) => {
    setIsLeaving(true);
    navigateToSlotsTab(router, tab, { clearBooking: true });
  };

  if (!isLeaving && (!selectedSlot || !paidAt)) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View
          style={[
            styles.missingState,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <Text style={styles.missingTitle}>Booking details unavailable</Text>
        </View>
      </SafeAreaView>
    );
  }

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
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: resolveSlotBookingSuccessScrollPadding(width),
          },
        ]}
      >
        <Animated.View entering={FadeInDown.duration(420)} style={styles.hero}>
          <SlotBookingPaymentSuccessIcon
            width={scaleSlotBookingFlowSize(width, 80)}
            height={scaleSlotBookingFlowSize(width, 80)}
            style={{ marginBottom: scaleSlotBookingFlowSize(width, 16) }}
          />
          <Text
            style={[
              styles.heroTitle,
              { fontSize: scaleSlotBookingFlowSize(width, 24) },
            ]}
          >
            Payment Successful!
          </Text>
          <Text
            style={[
              styles.heroSubtitle,
              { fontSize: scaleSlotBookingFlowSize(width, 14) },
            ]}
          >
            Your appointment booking request has been received. We&apos;ll now
            begin securing the earliest available appointment slot for you.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(420)}>
          <SlotsScallopCard padding={scaleSlotBookingFlowSize(width, 14)}>
            <View style={styles.cardHeader}>
              <Text
                style={[
                  styles.cardTitle,
                  { fontSize: scaleSlotBookingFlowSize(width, 15) },
                ]}
              >
                Booking Status
              </Text>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusBadgeText}>
                  Searching Appointment
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.innerCard,
                { padding: scaleSlotBookingFlowSize(width, 12) },
              ]}
            >
              <View style={styles.countryRow}>
                <CountryFlag alpha2={selectedSlot.alpha2} size="sm" />
                <View style={styles.countryCopy}>
                  <Text
                    style={[
                      styles.countryName,
                      { fontSize: scaleSlotBookingFlowSize(width, 15) },
                    ]}
                  >
                    {selectedSlot.countryName}
                  </Text>
                  <View style={styles.visaBadge}>
                    <Text style={styles.visaBadgeText}>Schengen Visa</Text>
                  </View>
                </View>
              </View>

              <View style={styles.innerDivider} />

              <View style={styles.detailRow}>
                <Ionicons name="location-outline" size={16} color="#8c95ac" />
                <Text
                  style={[
                    styles.detailText,
                    { fontSize: scaleSlotBookingFlowSize(width, 13) },
                  ]}
                >
                  Visa Center, {appointment?.cityName ?? 'New Delhi'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="calendar-outline" size={16} color="#8c95ac" />
                <Text
                  style={[
                    styles.detailText,
                    { fontSize: scaleSlotBookingFlowSize(width, 13) },
                  ]}
                >
                  {appointmentDateLabel}
                </Text>
              </View>
            </View>
          </SlotsScallopCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(420)}>
          <View
            style={[
              styles.card,
              {
                padding: scaleSlotBookingFlowSize(width, 14),
                marginTop: scaleSlotBookingFlowSize(width, 12),
              },
            ]}
          >
            <Text
              style={[
                styles.cardTitle,
                {
                  fontSize: scaleSlotBookingFlowSize(width, 15),
                  marginBottom: scaleSlotBookingFlowSize(width, 12),
                },
              ]}
            >
              What Happens Next
            </Text>

            {SLOT_BOOKING_WHATS_NEXT_STEPS.map((step, index) => (
              <TimelineStep
                key={step.id}
                stepNumber={index + 1}
                title={step.title}
                description={step.description}
                status={step.status}
                width={width}
                isLast={index === SLOT_BOOKING_WHATS_NEXT_STEPS.length - 1}
              />
            ))}
          </View>
        </Animated.View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(insets.bottom, 12),
            paddingTop: resolveSlotBookingFlowFooterTopPadding(width),
            gap: scaleSlotBookingFlowSize(width, 10),
          },
        ]}
      >
        <Button
          label="Go to My Booking"
          rightIcon="arrow-forward"
          onPress={() => finishToSlots('my-booking')}
        />
        <Button
          label="Explore Other Countries"
          variant="outline"
          onPress={() => finishToSlots('available')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => toast.info('Receipt download will be available soon.')}
          style={styles.receiptLink}
        >
          <Text style={styles.receiptLinkText}>Download Payment Receipt</Text>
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FBFBFB',
  },
  processingSafeArea: {
    flex: 1,
    backgroundColor: '#FBFBFB',
  },
  processingContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 24,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  heroTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    textAlign: 'center',
    marginBottom: 10,
  },
  heroSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    textAlign: 'center',
    lineHeight: 21,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EEF1F7',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF4E5',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
  },
  statusBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#F59E0B',
  },
  innerCard: {
    borderWidth: 1,
    borderColor: '#EEF1F7',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  countryCopy: {
    gap: 6,
  },
  countryName: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  visaBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  visaBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  innerDivider: {
    height: 1,
    backgroundColor: '#EEF1F7',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  detailText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#4a5168',
  },
  timelineStep: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineRailCol: {
    alignItems: 'center',
    width: 28,
  },
  timelineCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineCircleDone: {
    backgroundColor: '#386EFF',
  },
  timelineCircleActive: {
    backgroundColor: '#386EFF',
  },
  timelineCirclePending: {
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#E8ECF5',
  },
  timelineNumber: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
  },
  timelineNumberPending: {
    color: '#B8BECF',
  },
  timelineConnector: {
    width: 2,
    flex: 1,
    minHeight: 28,
    marginTop: 4,
    marginBottom: 4,
  },
  timelineConnectorActive: {
    backgroundColor: '#386EFF',
  },
  timelineConnectorPending: {
    backgroundColor: '#ECEDEE',
  },
  timelineCopy: {
    flex: 1,
    paddingBottom: 18,
  },
  timelineTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  timelineTitlePending: {
    color: '#B8BECF',
  },
  timelineDescription: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    lineHeight: 18,
  },
  timelineDescriptionPending: {
    color: '#C7CDDA',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E8ECF5',
    backgroundColor: '#FFFFFF',
  },
  receiptLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  receiptLinkText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  missingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
});
