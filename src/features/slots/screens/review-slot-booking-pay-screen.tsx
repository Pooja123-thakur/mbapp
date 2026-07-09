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
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import { formatTravelDateRangeWithDays } from '@/features/onboarding/utils/formatTravelDateRange';
import { SlotsScallopCard } from '@/features/slots/components/slots-scallop-card';
import {
  APPOINTMENT_SLOT_BOOKING_PRICE,
  calculateSlotBookingTotal,
  getTravelDocumentationIncludes,
  hasTravelDocumentationPackage,
  TRAVEL_DOCUMENTATION_PACKAGE_PRICE,
} from '@/features/slots/constants/slotBookingFlow';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import { returnToSlotsTabScreen } from '@/features/slots/utils/navigateToSlotsTab';

function InfoRow({
  icon,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={16} color="#8c95ac" />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

export function ReviewSlotBookingPayScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { orderSummary, isAppointmentSlotBookingFlow } =
    useOnboardingFlowConfig();
  const selectedSlot = useSlotBookingStore((state) => state.selectedSlot);
  const wantsTravelDocumentation = useSlotBookingStore(
    (state) => state.wantsTravelDocumentation,
  );
  const completePayment = useSlotBookingStore((state) => state.completePayment);
  const appointment = useVisaApplicationStore((state) => state.appointment);
  const services = useVisaApplicationStore((state) => state.services);
  const travelStart = useOnboardingStore((state) => state.travelStart);
  const travelEnd = useOnboardingStore((state) => state.travelEnd);
  const [packageExpanded, setPackageExpanded] = useState(true);

  const metrics = useMemo(() => {
    const compact = width < 360;

    return {
      compact,
      cardPadding: compact ? 14 : 18,
      sectionGap: compact ? 14 : 18,
      rowGap: compact ? 10 : 12,
      titleSize: compact ? 15 : 16,
      bodySize: compact ? 12 : 13,
      totalSize: compact ? 24 : 28,
    };
  }, [width]);

  useEffect(() => {
    if (!selectedSlot || !isAppointmentSlotBookingFlow) {
      returnToSlotsTabScreen(router);
    }
  }, [isAppointmentSlotBookingFlow, router, selectedSlot]);

  const countryName = selectedSlot?.countryName ?? 'Spain';
  const alpha2 = selectedSlot?.alpha2 ?? 'ES';
  const visaCenterLabel = appointment?.cityName ?? 'New Delhi';
  const travelDatesLabel = useMemo(() => {
    const rangeLabel = formatTravelDateRangeWithDays(travelStart, travelEnd);
    if (rangeLabel && rangeLabel !== '—') {
      return rangeLabel;
    }

    return (
      selectedSlot?.earliestDateLabel ?? '15 Jun 2025 – 25 Jun 2025 (10 Days)'
    );
  }, [selectedSlot?.earliestDateLabel, travelEnd, travelStart]);

  const includesTravelDocs = hasTravelDocumentationPackage(
    wantsTravelDocumentation,
    services,
  );
  const travelDocIncludes = getTravelDocumentationIncludes(services);
  const total = calculateSlotBookingTotal(wantsTravelDocumentation, services);

  const handlePay = () => {
    completePayment();
    router.replace('/slots/slot-booking-success');
  };

  if (!selectedSlot || !isAppointmentSlotBookingFlow) {
    return null;
  }

  return (
    <OnboardingShell
      title="Review & Pay"
      subtitle="Review your booking details before payment."
      subtitleClassName="text-[15px] leading-6 text-[#737780] text-center"
      titleClassName="text-center"
      backgroundColor={ONBOARDING_LAYOUT.summaryScreenBackground}
      stepLabel={orderSummary.stepLabel}
      currentStep={orderSummary.currentStep}
      totalSteps={orderSummary.totalSteps}
      footerPinnedToBottom
      footerContainerStyle={styles.footerContainer}
      onBack={() => router.back()}
      footer={
        <View>
          <View
            style={[styles.footerSummary, { marginBottom: metrics.sectionGap }]}
          >
            <View style={styles.footerTotalBlock}>
              <Text style={styles.footerTotalLabel}>Total Payable</Text>
              <Text
                style={[
                  styles.footerTotalValue,
                  { fontSize: metrics.totalSize },
                ]}
              >
                ${total}
              </Text>
              <Text style={styles.footerTaxNote}>
                Includes all applicable taxes
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              style={styles.footerBreakdown}
            >
              <Text style={styles.footerBreakdownText}>Price Breakdown</Text>
            </Pressable>
          </View>
          <Button
            label="Proceed to Payment"
            variant="primary"
            onPress={handlePay}
          />
        </View>
      }
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 8, paddingTop: 4 }}
      >
        <View style={[styles.cardsStack, { gap: metrics.sectionGap }]}>
          <SlotsScallopCard padding={metrics.cardPadding}>
            <View
              style={[styles.innerCard, { padding: metrics.cardPadding - 2 }]}
            >
              <View style={styles.visaHeader}>
                <View style={styles.visaHeaderMain}>
                  <View style={styles.visaTitleRow}>
                    <CountryFlag alpha2={alpha2} size="sm" />
                    <Text
                      style={[
                        styles.visaTitle,
                        { fontSize: metrics.titleSize },
                      ]}
                      numberOfLines={2}
                    >
                      {countryName} Visa
                    </Text>
                  </View>
                  <View style={styles.visaBadge}>
                    <Text style={styles.visaBadgeText}>Schengen Visa</Text>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/onboarding/travel-services')}
                  hitSlop={8}
                  style={styles.editButton}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                  <Ionicons name="create-outline" size={14} color="#386EFF" />
                </Pressable>
              </View>

              <View
                style={[
                  styles.cardDivider,
                  {
                    marginTop: metrics.rowGap,
                    marginBottom: metrics.sectionGap,
                  },
                ]}
              />

              <InfoRow
                icon="location-outline"
                text={`Visa Center, ${visaCenterLabel}`}
              />
              <InfoRow icon="calendar-outline" text={travelDatesLabel} />
            </View>
          </SlotsScallopCard>

          <View style={[styles.summaryCard, { padding: metrics.cardPadding }]}>
            <Text
              style={[
                styles.sectionTitle,
                { fontSize: metrics.titleSize, marginBottom: metrics.rowGap },
              ]}
            >
              Selected Services
            </Text>

            <View style={styles.serviceRow}>
              <View style={styles.serviceIconWrap}>
                <Ionicons name="search-outline" size={18} color="#386EFF" />
              </View>
              <View style={styles.serviceCopy}>
                <Text style={styles.serviceTitle}>
                  Appointment Slot Booking
                </Text>
                <Text style={styles.serviceSubtitle}>
                  We&apos;ll secure the earliest available appointment for your
                  selected destination.
                </Text>
              </View>
              <Text style={styles.servicePrice}>
                ${APPOINTMENT_SLOT_BOOKING_PRICE}
              </Text>
            </View>

            {includesTravelDocs ? (
              <>
                <View
                  style={[
                    styles.serviceDivider,
                    { marginVertical: metrics.rowGap },
                  ]}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setPackageExpanded((current) => !current)}
                  style={styles.serviceRow}
                >
                  <View style={styles.serviceIconWrap}>
                    <Ionicons name="cube-outline" size={18} color="#386EFF" />
                  </View>
                  <View style={styles.serviceCopy}>
                    <Text style={styles.serviceTitle}>
                      Travel Documentation Package
                    </Text>
                    <View style={styles.recommendedBadge}>
                      <Text style={styles.recommendedText}>Recommended</Text>
                    </View>
                  </View>
                  <View style={styles.servicePriceCol}>
                    <Text style={styles.servicePrice}>
                      ${TRAVEL_DOCUMENTATION_PACKAGE_PRICE}
                    </Text>
                    <Ionicons
                      name={packageExpanded ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color="#8c95ac"
                    />
                  </View>
                </Pressable>

                {packageExpanded ? (
                  <View
                    style={{ gap: metrics.rowGap, marginTop: metrics.rowGap }}
                  >
                    {travelDocIncludes.map((item) => (
                      <View key={item} style={styles.includedRow}>
                        <Text style={styles.includedLabel}>{item}</Text>
                        <Text style={styles.includedValue}>Included</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  cardsStack: {},
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EEF1F7',
  },
  innerCard: {
    borderWidth: 1,
    borderColor: '#EEF1F7',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  visaHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  visaHeaderMain: {
    flex: 1,
    gap: 8,
  },
  visaTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  visaTitle: {
    flex: 1,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  visaBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  visaBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EEF1F7',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#4a5168',
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  serviceIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceCopy: {
    flex: 1,
    gap: 6,
  },
  serviceTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  serviceSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  servicePrice: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  servicePriceCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  serviceDivider: {
    height: 1,
    backgroundColor: '#EEF1F7',
  },
  recommendedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF4E5',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  recommendedText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#F59E0B',
  },
  includedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  includedLabel: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#4a5168',
  },
  includedValue: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1f9d55',
  },
  footerContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#EEF1F7',
  },
  footerSummary: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerTotalBlock: {
    flex: 1,
    gap: 2,
  },
  footerTotalLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  footerTotalValue: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  footerTaxNote: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  footerBreakdown: {
    paddingVertical: 4,
  },
  footerBreakdownText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
