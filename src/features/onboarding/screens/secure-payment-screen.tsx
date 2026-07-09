import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { createStripeCheckoutSession } from '@/api/services/payments';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { persistPaidHomeApplication } from '@/features/home/store/homeApplicationStore';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { OrderDetailsModal } from '@/features/onboarding/components/order-details-modal';
import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import { calculateOrderTotal } from '@/features/onboarding/constants/travelServices';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import { formatTravelDateRangeWithDays } from '@/features/onboarding/utils/formatTravelDateRange';
import { useCreateTravelRequestMutation } from '@/features/travel-requests/hooks/useTravelRequests';
import { buildTravelRequestPayload } from '@/features/travel-requests/utils/buildTravelRequestPayload';

type PaymentMethodId = 'card' | 'upi' | 'apple' | 'google';

type PaymentMethod = {
  id: PaymentMethodId;
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  brands?: string[];
};

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'card',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, Amex, RuPay',
    icon: 'card-outline',
    brands: ['VISA', 'MC', 'AMEX', 'RuPay'],
  },
  {
    id: 'upi',
    title: 'UPI',
    subtitle: 'Pay using any UPI app',
    icon: 'phone-portrait-outline',
    brands: ['GPay', 'PhonePe', 'BHIM'],
  },
  {
    id: 'apple',
    title: 'Apple Pay',
    subtitle: 'Pay using Apple Pay',
    icon: 'logo-apple',
  },
  {
    id: 'google',
    title: 'Google Pay',
    subtitle: 'Pay using Google Pay',
    icon: 'logo-google',
  },
];

const TRUST_BADGES = [
  {
    icon: 'lock-closed-outline' as const,
    title: 'SSL Encrypted',
    subtitle: 'Your data is 256-bit encrypted',
  },
  {
    icon: 'checkmark-circle-outline' as const,
    title: 'Secure Checkout',
    subtitle: 'Your payment is safe with us',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'PCI Compliant',
    subtitle: 'We comply with PCI DSS standards',
  },
];

export function SecurePaymentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tripType = useOnboardingStore((s) => s.tripType);
  const destinationCountry = useOnboardingStore((s) => s.destinationCountry);
  const guideCountry = useOnboardingStore((s) => s.guideCountry);
  const travelStart = useOnboardingStore((s) => s.travelStart);
  const travelEnd = useOnboardingStore((s) => s.travelEnd);
  const schengenLegs = useOnboardingStore((s) => s.schengenLegs);
  const travelPurpose = useOnboardingStore((s) => s.travelPurpose);
  const appointment = useVisaApplicationStore((s) => s.appointment);
  const hasSelectedAppointment = Boolean(appointment?.dateIso);
  const travellers = useVisaApplicationStore((s) => s.travellers);
  const services = useVisaApplicationStore((s) => s.services);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>('card');
  const [orderDetailsVisible, setOrderDetailsVisible] = useState(false);
  const createRequest = useCreateTravelRequestMutation();

  const compact = width < 360;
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

  const travelRequestPayload = useMemo(
    () =>
      buildTravelRequestPayload({
        tripType,
        destinationCountry,
        guideCountry,
        travelStart,
        travelEnd,
        schengenLegs,
        travelPurpose,
        appointment,
        travellers,
        services,
      }),
    [
      appointment,
      destinationCountry,
      guideCountry,
      schengenLegs,
      services,
      travelEnd,
      travelPurpose,
      travelStart,
      travellers,
      tripType,
    ],
  );

  const totalLabel = `$${total.toLocaleString('en-US')}`;

  const travelDatesLabel = useMemo(
    () => formatTravelDateRangeWithDays(travelStart, travelEnd),
    [travelStart, travelEnd],
  );

  const billingEmail = useMemo(() => {
    const primary = travellers.find((t) => t.isPrimary) ?? travellers[0];
    if (!primary) return 'priya.sharma@email.com';
    const local = `${primary.firstName}.${primary.lastName}`
      .toLowerCase()
      .replace(/\s+/g, '');
    return `${local}@email.com`;
  }, [travellers]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={18} color="#5b6bff" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text
            style={[styles.headerTitle, compact && styles.headerTitleCompact]}
          >
            Secure Payment
          </Text>
          <Text style={styles.headerSubtitle}>Your payment is 100% secure</Text>
        </View>

        <View style={styles.shieldBadge}>
          <Ionicons name="shield-checkmark" size={18} color="#1f9d55" />
        </View>
      </View>

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 140 },
        ]}
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={styles.summaryMain}>
              <View style={styles.summaryTitleRow}>
                {country ? (
                  <CountryFlag alpha2={country.alpha2} size="sm" />
                ) : null}
                <Text style={styles.summaryTitle} numberOfLines={2}>
                  {countryName} Visa
                </Text>
              </View>
              <View style={styles.visaBadge}>
                <Text style={styles.visaBadgeText}>{visaTypeLabel}</Text>
              </View>
            </View>
            <View style={styles.summaryPriceCol}>
              <Text style={styles.summaryPriceLabel}>Total Payable</Text>
              <Text style={styles.summaryPriceValue}>{totalLabel}</Text>
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryMeta}>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={14} color="#8c95ac" />
              <Text style={styles.metaText}>
                {appointment?.cityName
                  ? `${appointment.cityName} VFS Global Center`
                  : 'VFS center to be assigned'}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color="#8c95ac" />
              <Text style={styles.metaText}>{travelDatesLabel}</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setOrderDetailsVisible(true)}
            style={styles.viewDetails}
          >
            <Text style={styles.viewDetailsText}>View Details</Text>
            <Ionicons name="chevron-forward" size={14} color="#386EFF" />
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Choose Payment Method</Text>

        <View style={styles.methodsCard}>
          {PAYMENT_METHODS.map((method, index) => {
            const selected = selectedMethod === method.id;
            return (
              <View key={method.id}>
                {index > 0 ? <View style={styles.methodDivider} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setSelectedMethod(method.id)}
                  style={styles.methodRow}
                >
                  <View
                    style={[styles.radio, selected && styles.radioSelected]}
                  >
                    {selected ? <View style={styles.radioDot} /> : null}
                  </View>

                  <View style={styles.methodIconWrap}>
                    <Ionicons name={method.icon} size={18} color="#386EFF" />
                  </View>

                  <View style={styles.methodCopy}>
                    <Text style={styles.methodTitle}>{method.title}</Text>
                    {method.subtitle ? (
                      <Text style={styles.methodSubtitle}>
                        {method.subtitle}
                      </Text>
                    ) : null}
                    {method.brands ? (
                      <View style={styles.brandRow}>
                        {method.brands.map((brand) => (
                          <View key={brand} style={styles.brandPill}>
                            <Text style={styles.brandText}>{brand}</Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>

                  <Ionicons name="chevron-forward" size={16} color="#c5ccdb" />
                </Pressable>
              </View>
            );
          })}
        </View>

        <View style={styles.billingCard}>
          <Text style={styles.billingTitle}>Billing Email</Text>
          <View style={styles.emailRow}>
            <View style={styles.emailIconWrap}>
              <Ionicons name="mail-outline" size={18} color="#386EFF" />
            </View>
            <Text style={styles.emailText} numberOfLines={1}>
              {billingEmail}
            </Text>
            <Pressable accessibilityRole="button">
              <Text style={styles.changeLink}>Change</Text>
            </Pressable>
          </View>
          <View style={styles.receiptNote}>
            <Ionicons name="checkmark-circle" size={14} color="#1f9d55" />
            <Text style={styles.receiptNoteText}>
              Receipt will be sent to this email
            </Text>
          </View>
        </View>

        <View style={styles.trustRow}>
          {TRUST_BADGES.map((badge) => (
            <View key={badge.title} style={styles.trustCard}>
              <Ionicons name={badge.icon} size={16} color="#1f9d55" />
              <Text style={styles.trustTitle}>{badge.title}</Text>
              <Text style={styles.trustSubtitle}>{badge.subtitle}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}
      >
        <View style={styles.footerTotal}>
          <Text style={styles.footerTotalLabel}>Total Payable</Text>
          <Text style={styles.footerTotalValue}>{totalLabel}</Text>
          <Text style={styles.footerTaxNote}>Inclusive of all taxes</Text>
        </View>
        <Button
          label={`Pay Securely ${totalLabel}`}
          variant="primary"
          disabled={createRequest.isPending}
          onPress={async () => {
            try {
              const createdRequest =
                await createRequest.mutateAsync(travelRequestPayload);
              persistPaidHomeApplication(String(createdRequest.requestId));

              if (selectedMethod === 'card') {
                const session = await createStripeCheckoutSession({
                  travel_request_id: createdRequest.requestId,
                });
                await Linking.openURL(session.checkoutUrl);
                toast.info(
                  'Stripe checkout opened. After payment, return to app to continue.',
                );
              } else {
                toast.info(
                  'UPI and wallet methods are not live yet. Using card checkout is recommended.',
                );
              }

              router.push('/onboarding/application-created');
            } catch (error) {
              toast.error(
                error instanceof Error
                  ? error.message
                  : 'Could not initiate payment. Please try again.',
              );
            }
          }}
        />
      </View>

      <OrderDetailsModal
        visible={orderDetailsVisible}
        onClose={() => setOrderDetailsVisible(false)}
        onEditOrder={() => router.push('/onboarding/order-summary')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ONBOARDING_LAYOUT.summaryScreenBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: ONBOARDING_LAYOUT.summaryScreenBackground,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  headerTitleCompact: {
    fontSize: 17,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#8c95ac',
  },
  shieldBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e8f8ef',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    padding: 16,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryMain: {
    flex: 1,
    gap: 8,
  },
  summaryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  summaryTitle: {
    fontSize: 16,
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
  summaryPriceCol: {
    alignItems: 'flex-end',
  },
  summaryPriceLabel: {
    fontSize: 11,
    color: '#8c95ac',
  },
  summaryPriceValue: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e8ecf5',
    marginVertical: 14,
  },
  summaryMeta: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    flex: 1,
    fontSize: 13,
    color: '#5c6478',
  },
  viewDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 2,
    marginTop: 10,
  },
  viewDetailsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#386EFF',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
    marginTop: 4,
  },
  methodsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    overflow: 'hidden',
  },
  methodDivider: {
    height: 1,
    backgroundColor: '#e8ecf5',
    marginLeft: 56,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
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
  methodIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodCopy: {
    flex: 1,
    paddingRight: 4,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  methodSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#8c95ac',
  },
  brandRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  brandPill: {
    borderRadius: 6,
    backgroundColor: '#f5f7fc',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  brandText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#5c6478',
  },
  billingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    padding: 16,
  },
  billingTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emailIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  changeLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#386EFF',
  },
  receiptNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  receiptNoteText: {
    fontSize: 12,
    color: '#8c95ac',
  },
  trustRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  trustCard: {
    flex: 1,
    backgroundColor: '#e8f8ef',
    borderWidth: 1,
    borderColor: '#b8e6cc',
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  trustTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  trustSubtitle: {
    fontSize: 9,
    lineHeight: 12,
    color: '#5c6478',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e8ecf5',
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 12,
  },
  footerTotal: {
    gap: 2,
  },
  footerTotalLabel: {
    fontSize: 13,
    color: '#8c95ac',
  },
  footerTotalValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  footerTaxNote: {
    fontSize: 11,
    color: '#8c95ac',
  },
});
