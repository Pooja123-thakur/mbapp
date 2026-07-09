import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/ui/button';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { OrderBreakdownModal } from '@/features/onboarding/components/order-breakdown-modal';
import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import {
  calculateOrderTotal,
  getOrderBreakdown,
  PACKAGE_DEALS,
  SLOT_SEARCH_PRICE,
  TRAVEL_SERVICE_PRICES,
} from '@/features/onboarding/constants/travelServices';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import {
  hasSelectedTravelServices,
  useVisaApplicationStore,
} from '@/features/onboarding/store/visaApplicationStore';
import { formatTravelDateRangeWithDays } from '@/features/onboarding/utils/formatTravelDateRange';

const RECEIPT_WAVE_HEIGHT = 7;
const RECEIPT_WAVE_OVERLAP = 4;
const RECEIPT_WAVE_SEGMENT = 22;

function buildReceiptScallopPath(width: number): string {
  const segments = Math.max(10, Math.round(width / RECEIPT_WAVE_SEGMENT));
  const segmentWidth = width / segments;
  let path = `M 0 ${RECEIPT_WAVE_HEIGHT}`;

  for (let i = 0; i < segments; i += 1) {
    const peakX = (i + 0.5) * segmentWidth;
    const endX = (i + 1) * segmentWidth;
    path += ` Q ${peakX} 0 ${endX} ${RECEIPT_WAVE_HEIGHT}`;
  }

  const bottomY = RECEIPT_WAVE_HEIGHT + RECEIPT_WAVE_OVERLAP;
  path += ` L ${width} ${bottomY} L 0 ${bottomY} Z`;
  return path;
}

function ReceiptScallopEdge({ width }: { width: number }) {
  const path = useMemo(() => buildReceiptScallopPath(width), [width]);
  const svgHeight = RECEIPT_WAVE_HEIGHT + RECEIPT_WAVE_OVERLAP;

  return (
    <Svg
      width={width}
      height={svgHeight}
      viewBox={`0 0 ${width} ${svgHeight}`}
      style={styles.receiptScallopSvg}
      pointerEvents="none"
    >
      <Path d={path} fill="#fff" />
    </Svg>
  );
}

export function OrderSummaryScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { orderSummary } = useOnboardingFlowConfig();
  const tripType = useOnboardingStore((s) => s.tripType);
  const destinationCountry = useOnboardingStore((s) => s.destinationCountry);
  const guideCountry = useOnboardingStore((s) => s.guideCountry);
  const travelStart = useOnboardingStore((s) => s.travelStart);
  const travelEnd = useOnboardingStore((s) => s.travelEnd);
  const appointment = useVisaApplicationStore((s) => s.appointment);
  const hasSelectedAppointment = Boolean(appointment?.dateIso);
  const travellers = useVisaApplicationStore((s) => s.travellers);
  const services = useVisaApplicationStore((s) => s.services);
  const hasTravelDocs = hasSelectedTravelServices(services);
  const [packageExpanded, setPackageExpanded] = useState(true);
  const [breakdownVisible, setBreakdownVisible] = useState(false);
  const [receiptWidth, setReceiptWidth] = useState(0);

  const openEditVisaDetails = () => {
    router.push({
      pathname: '/onboarding/edit-visa-details',
      params: { returnTo: 'order-summary' },
    });
  };

  const openEditTravellers = () => {
    router.push({
      pathname: '/onboarding/whos-traveling',
      params: { returnTo: 'order-summary' },
    });
  };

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

  const country = guideCountry ?? destinationCountry;
  const countryName = country?.name ?? 'Spain';
  const visaTypeLabel =
    tripType === 'multi' ? 'Multi-Country Visa' : 'Single-Country Visa';

  const total = useMemo(
    () =>
      calculateOrderTotal(services, travellers.length, {
        includeSlotSearch: !hasSelectedAppointment,
      }),
    [hasSelectedAppointment, services, travellers.length],
  );

  const travelDatesLabel = useMemo(
    () => formatTravelDateRangeWithDays(travelStart, travelEnd),
    [travelStart, travelEnd],
  );

  const breakdownLines = useMemo(
    () =>
      getOrderBreakdown(services, travellers.length, {
        includeSlotSearch: !hasSelectedAppointment,
      }),
    [hasSelectedAppointment, services, travellers.length],
  );

  const selectedDeal = PACKAGE_DEALS.find(
    (deal) => deal.id === services.packageDealId,
  );
  const travellerCount = Math.max(travellers.length, 1);

  return (
    <>
      <OnboardingShell
        title="Order Summary"
        subtitle="Review your details before payment"
        subtitleClassName="text-[15px] leading-6 text-[#737780] text-center"
        titleClassName="text-center"
        backgroundColor={ONBOARDING_LAYOUT.summaryScreenBackground}
        stepLabel={orderSummary.stepLabel}
        currentStep={orderSummary.currentStep}
        totalSteps={orderSummary.totalSteps}
        footerPinnedToBottom
        footerContainerStyle={styles.orderSummaryFooter}
        onBack={() => router.back()}
        footer={
          <View>
            <View
              style={[
                styles.footerSummary,
                { marginBottom: metrics.sectionGap },
              ]}
            >
              <View style={styles.footerTotalBlock}>
                <Text style={styles.footerTotalLabel}>Total Payable</Text>
                <Text
                  style={[
                    styles.footerTotalValue,
                    { fontSize: metrics.totalSize },
                  ]}
                >
                  ${total.toLocaleString('en-US')}
                </Text>
                <Text style={styles.footerTaxNote}>
                  All prices are inclusive of taxes
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => setBreakdownVisible(true)}
                style={styles.footerBreakdown}
              >
                <Text style={styles.footerBreakdownText}>View Breakdown</Text>
              </Pressable>
            </View>
            <Button
              label="Continue to Payment"
              variant="primary"
              onPress={() => router.push('/onboarding/secure-payment')}
            />
          </View>
        }
      >
        <View
          style={[styles.cardsStack, { gap: metrics.sectionGap }]}
          onLayout={(event) => {
            setReceiptWidth(event.nativeEvent.layout.width);
          }}
        >
          <View style={styles.receiptWrap}>
            {receiptWidth > 0 ? (
              <ReceiptScallopEdge width={receiptWidth} />
            ) : null}

            <View
              style={[
                styles.receiptSummaryCard,
                {
                  padding: metrics.cardPadding,
                  marginTop: -RECEIPT_WAVE_OVERLAP,
                  gap: metrics.sectionGap,
                },
              ]}
            >
              <View
                style={[styles.innerCard, { padding: metrics.cardPadding - 2 }]}
              >
                <View style={styles.visaHeader}>
                  <View style={styles.visaHeaderMain}>
                    <View style={styles.visaTitleRow}>
                      {country ? (
                        <CountryFlag alpha2={country.alpha2} size="sm" />
                      ) : null}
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
                      <Text style={styles.visaBadgeText}>{visaTypeLabel}</Text>
                    </View>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    onPress={openEditVisaDetails}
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
                  text={
                    hasSelectedAppointment
                      ? `${appointment.cityName} VFS Global Center`
                      : 'VFS center to be assigned'
                  }
                />
                <InfoRow icon="calendar-outline" text={travelDatesLabel} />
                {hasSelectedAppointment ? (
                  <InfoRow
                    icon="time-outline"
                    text={`${appointment.dayLabel}, ${appointment.dateLabel} · ${appointment.timingPeriod} (${appointment.timeLabel})`}
                    isLast
                  />
                ) : (
                  <InfoRow
                    icon="time-outline"
                    text="Appointment slot not selected yet"
                    isLast
                  />
                )}
              </View>

              <View
                style={[styles.innerCard, { padding: metrics.cardPadding - 2 }]}
              >
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionHeaderLeft}>
                    <Ionicons name="people-outline" size={16} color="#386EFF" />
                    <Text
                      style={[
                        styles.sectionTitle,
                        { fontSize: metrics.titleSize },
                      ]}
                    >
                      Travellers ({travellers.length})
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={openEditTravellers}
                    hitSlop={8}
                  >
                    <Text style={styles.editLink}>Edit</Text>
                  </Pressable>
                </View>

                <View
                  style={{ gap: metrics.rowGap, marginTop: metrics.rowGap }}
                >
                  {travellers.map((traveller) => {
                    const initials =
                      `${traveller.firstName[0] ?? ''}${traveller.lastName[0] ?? ''}`.toUpperCase();
                    const ending = traveller.passportNumber.slice(-4);

                    return (
                      <View key={traveller.id} style={styles.travellerRow}>
                        <View style={styles.travellerAvatar}>
                          <Text style={styles.travellerInitials}>
                            {initials}
                          </Text>
                        </View>
                        <View style={styles.travellerCopy}>
                          <Text style={styles.travellerName} numberOfLines={1}>
                            {traveller.firstName} {traveller.lastName}
                          </Text>
                          <Text style={styles.travellerMeta}>
                            Passport ending {ending}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>

          <View style={[styles.summaryCard, { padding: metrics.cardPadding }]}>
            <Text
              style={[
                styles.sectionTitle,
                { fontSize: metrics.titleSize, marginBottom: metrics.rowGap },
              ]}
            >
              Selected Services
            </Text>

            {!hasSelectedAppointment ? (
              <ServiceRow
                icon="search-outline"
                title="Slot Search Service"
                subtitle="We will find the earliest available slot for you"
                price={`$${SLOT_SEARCH_PRICE.toLocaleString('en-US')}`}
                compact={metrics.compact}
              />
            ) : null}

            {hasTravelDocs && services.completePackage ? (
              <>
                <View
                  style={[
                    styles.serviceDivider,
                    { marginVertical: metrics.rowGap },
                  ]}
                />
                <View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setPackageExpanded((current) => !current)}
                    style={styles.serviceRow}
                  >
                    <View style={styles.serviceIconWrap}>
                      <Ionicons name="gift-outline" size={18} color="#386EFF" />
                    </View>
                    <View style={styles.serviceCopy}>
                      <Text style={styles.serviceTitle}>
                        Complete Travel Package
                      </Text>
                      <View style={styles.bestValueBadge}>
                        <Text style={styles.bestValueText}>Best Value</Text>
                      </View>
                    </View>
                    <View style={styles.servicePriceCol}>
                      <Text style={styles.servicePrice}>
                        $
                        {(
                          TRAVEL_SERVICE_PRICES.completePackage * travellerCount
                        ).toLocaleString('en-US')}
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
                      style={[styles.includedList, { gap: metrics.rowGap - 2 }]}
                    >
                      <IncludedRow
                        icon="airplane-outline"
                        label="Flight Reservation"
                      />
                      <IncludedRow
                        icon="bed-outline"
                        label="Hotel Confirmation"
                      />
                      <IncludedRow
                        icon="shield-checkmark-outline"
                        label="Travel Insurance"
                      />
                    </View>
                  ) : null}
                </View>
              </>
            ) : null}

            {hasTravelDocs && selectedDeal ? (
              <>
                <View
                  style={[
                    styles.serviceDivider,
                    { marginVertical: metrics.rowGap },
                  ]}
                />
                <View style={styles.dealSummaryRow}>
                  <Text style={styles.dealSummaryTitle} numberOfLines={2}>
                    {selectedDeal.title}
                  </Text>
                  <Text style={styles.dealSummaryPrice}>
                    $
                    {(selectedDeal.price * travellerCount).toLocaleString(
                      'en-US',
                    )}
                  </Text>
                </View>
              </>
            ) : null}

            {hasTravelDocs && !services.completePackage && !selectedDeal ? (
              <>
                {services.flight ? (
                  <>
                    <View
                      style={[
                        styles.serviceDivider,
                        { marginVertical: metrics.rowGap },
                      ]}
                    />
                    <ServiceRow
                      icon="airplane-outline"
                      title="Flight Reservation"
                      subtitle="Embassy-ready itinerary with PNR"
                      price={`$${(
                        TRAVEL_SERVICE_PRICES.flight * travellerCount
                      ).toLocaleString('en-US')}`}
                      compact={metrics.compact}
                    />
                  </>
                ) : null}

                {services.hotel ? (
                  <>
                    <View
                      style={[
                        styles.serviceDivider,
                        { marginVertical: metrics.rowGap },
                      ]}
                    />
                    <ServiceRow
                      icon="bed-outline"
                      title="Hotel Confirmation"
                      subtitle="Confirmed hotel booking for your stay"
                      price={`$${(
                        TRAVEL_SERVICE_PRICES.hotel * travellerCount
                      ).toLocaleString('en-US')}`}
                      compact={metrics.compact}
                    />
                  </>
                ) : null}

                {services.insurance ? (
                  <>
                    <View
                      style={[
                        styles.serviceDivider,
                        { marginVertical: metrics.rowGap },
                      ]}
                    />
                    <ServiceRow
                      icon="shield-checkmark-outline"
                      title="Travel Insurance"
                      subtitle="Schengen-compliant travel insurance"
                      price={`$${(
                        TRAVEL_SERVICE_PRICES.insurance * travellerCount
                      ).toLocaleString('en-US')}`}
                      compact={metrics.compact}
                    />
                  </>
                ) : null}
              </>
            ) : null}

            {!hasTravelDocs && hasSelectedAppointment ? (
              <Text
                style={{
                  marginTop: metrics.rowGap,
                  fontSize: 13,
                  lineHeight: 18,
                  color: '#8c95ac',
                  fontFamily: 'Inter_400Regular',
                }}
              >
                No travel document services selected. You can add them later.
              </Text>
            ) : null}
          </View>
        </View>
      </OnboardingShell>

      <OrderBreakdownModal
        visible={breakdownVisible}
        total={total}
        lines={breakdownLines}
        onClose={() => setBreakdownVisible(false)}
      />
    </>
  );
}

function InfoRow({
  icon,
  text,
  isLast = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.infoRow, isLast && styles.infoRowLast]}>
      <Ionicons name={icon} size={14} color="#8c95ac" />
      <Text style={styles.infoText} numberOfLines={2}>
        {text}
      </Text>
    </View>
  );
}

function ServiceRow({
  icon,
  title,
  subtitle,
  price,
  compact,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  price: string;
  compact: boolean;
}) {
  return (
    <View style={styles.serviceRow}>
      <View style={styles.serviceIconWrap}>
        <Ionicons name={icon} size={18} color="#386EFF" />
      </View>
      <View style={[styles.serviceCopy, compact && { paddingRight: 8 }]}>
        <Text style={styles.serviceTitle}>{title}</Text>
        <Text style={styles.serviceSubtitle}>{subtitle}</Text>
      </View>
      <Text style={styles.servicePrice}>{price}</Text>
    </View>
  );
}

function IncludedRow({
  icon,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}) {
  return (
    <View style={styles.includedRow}>
      <View style={styles.includedLeft}>
        <Ionicons name={icon} size={14} color="#8c95ac" />
        <Text style={styles.includedLabel}>{label}</Text>
      </View>
      <Text style={styles.includedStatus}>Included</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cardsStack: {
    paddingBottom: 8,
  },
  receiptWrap: {
    position: 'relative',
    overflow: 'hidden',
  },
  receiptSummaryCard: {
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#e8ecf5',
  },
  innerCard: {
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 14,
    backgroundColor: '#fff',
  },
  receiptScallopSvg: {
    zIndex: 1,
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
    flexWrap: 'wrap',
  },
  visaTitle: {
    fontWeight: '700',
    color: '#1a1a2e',
    flexShrink: 1,
  },
  visaBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#eef3ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  visaBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#386EFF',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 2,
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#386EFF',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  infoRowLast: {
    marginBottom: 0,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#5c6478',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#1a1a2e',
  },
  editLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#386EFF',
  },
  travellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  travellerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#386EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  travellerInitials: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  travellerCopy: {
    flex: 1,
  },
  travellerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  travellerMeta: {
    marginTop: 2,
    fontSize: 12,
    color: '#8c95ac',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  serviceIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceCopy: {
    flex: 1,
    paddingRight: 12,
  },
  serviceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  serviceSubtitle: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 17,
    color: '#8c95ac',
  },
  servicePriceCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  serviceDivider: {
    height: 1,
    backgroundColor: '#e8ecf5',
  },
  bestValueBadge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    borderRadius: 999,
    backgroundColor: '#fff0e8',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  bestValueText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#e67e22',
  },
  includedList: {
    marginTop: 12,
    paddingLeft: 52,
  },
  includedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  includedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  includedLabel: {
    fontSize: 13,
    color: '#5c6478',
    flexShrink: 1,
  },
  includedStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f9d55',
  },
  dealSummaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  dealSummaryTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  dealSummaryPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  footerSummary: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 16,
  },
  footerTotalBlock: {
    flex: 1,
  },
  footerTotalLabel: {
    fontSize: 13,
    color: '#8c95ac',
  },
  footerTotalValue: {
    fontWeight: '700',
    color: '#1a1a2e',
    marginTop: 2,
  },
  footerTaxNote: {
    marginTop: 4,
    fontSize: 11,
    color: '#8c95ac',
  },
  footerBreakdown: {
    paddingBottom: 4,
  },
  footerBreakdownText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#386EFF',
  },
  orderSummaryFooter: {
    borderTopWidth: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});
