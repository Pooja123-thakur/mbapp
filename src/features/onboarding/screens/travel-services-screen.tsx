import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import {
  PACKAGE_DEALS,
  TRAVEL_SERVICE_PRICES,
} from '@/features/onboarding/constants/travelServices';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import {
  EMPTY_TRAVEL_SERVICES,
  type TravelServiceSelection,
  useVisaApplicationStore,
} from '@/features/onboarding/store/visaApplicationStore';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';

function ServiceRadio({ selected, size }: { selected: boolean; size: number }) {
  return (
    <View
      style={[
        styles.radio,
        {
          width: size,
          height: size,
          borderColor: selected ? '#386EFF' : '#d5dced',
        },
      ]}
    >
      {selected ? (
        <View
          style={[
            styles.radioDot,
            {
              width: size * 0.42,
              height: size * 0.42,
              borderRadius: size * 0.21,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

export function TravelServicesScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { travelServices, isAppointmentSlotBookingFlow } =
    useOnboardingFlowConfig();
  const services = useVisaApplicationStore((s) => s.services);
  const setServices = useVisaApplicationStore((s) => s.setServices);
  const setWantsTravelDocumentation = useSlotBookingStore(
    (s) => s.setWantsTravelDocumentation,
  );
  const [expandedDeals, setExpandedDeals] = useState(true);

  const metrics = useMemo(() => {
    const compact = width < 360;
    return {
      compact,
      iconSize: compact ? 40 : 44,
      iconGlyph: compact ? 17 : 20,
      cardPadding: compact ? 14 : 16,
      sectionGap: compact ? 16 : 20,
      cardGap: compact ? 12 : 14,
      titleSize: compact ? 15 : 16,
      bodySize: compact ? 12 : 13,
      checkboxSize: compact ? 22 : 24,
      contentBottom: 16,
    };
  }, [width]);

  const updateServices = (patch: Partial<TravelServiceSelection>) => {
    setServices({ ...services, ...patch });
  };

  useFocusEffect(
    useCallback(() => {
      if (!isAppointmentSlotBookingFlow) {
        return;
      }

      const current = useVisaApplicationStore.getState().services;
      const hasSelection =
        current.completePackage ||
        current.flight ||
        current.hotel ||
        current.insurance ||
        current.packageDealId;

      if (hasSelection) {
        return;
      }

      setServices({
        completePackage: true,
        flight: false,
        hotel: false,
        insurance: false,
        packageDealId: null,
      });
    }, [isAppointmentSlotBookingFlow, setServices]),
  );

  const toggleCompletePackage = () => {
    if (services.completePackage) {
      updateServices({ completePackage: false });
      return;
    }

    updateServices({
      completePackage: true,
      flight: false,
      hotel: false,
      insurance: false,
      packageDealId: null,
    });
  };

  const selectIndividual = (key: 'flight' | 'hotel' | 'insurance') => {
    if (services[key]) {
      updateServices({
        completePackage: false,
        flight: false,
        hotel: false,
        insurance: false,
        packageDealId: null,
      });
      return;
    }

    updateServices({
      completePackage: false,
      flight: key === 'flight',
      hotel: key === 'hotel',
      insurance: key === 'insurance',
      packageDealId: null,
    });
  };

  const selectPackageDeal = (dealId: string) => {
    if (services.packageDealId === dealId) {
      updateServices({
        completePackage: false,
        flight: false,
        hotel: false,
        insurance: false,
        packageDealId: null,
      });
      return;
    }

    updateServices({
      completePackage: false,
      flight: false,
      hotel: false,
      insurance: false,
      packageDealId: dealId,
    });
  };

  const goToSummary = () => {
    if (isAppointmentSlotBookingFlow) {
      setWantsTravelDocumentation(true);
      router.push('/slots/review-slot-booking-pay');
      return;
    }

    router.push('/onboarding/order-summary');
  };

  const skipTravelDocs = () => {
    // Match web `travel_docs_requested: 'none'` — do not charge or show packages.
    setServices(EMPTY_TRAVEL_SERVICES);
    if (isAppointmentSlotBookingFlow) {
      setWantsTravelDocumentation(false);
      router.push('/slots/review-slot-booking-pay');
      return;
    }

    router.push('/onboarding/order-summary');
  };

  return (
    <OnboardingShell
      title="Travel Document Services"
      subtitle="Choose the documents you need for your visa application."
      subtitleClassName="text-[15px] leading-6 text-[#737780]"
      backgroundColor={ONBOARDING_LAYOUT.summaryScreenBackground}
      stepLabel={travelServices.stepLabel}
      currentStep={travelServices.currentStep}
      totalSteps={travelServices.totalSteps}
      footerPinnedToBottom
      skipLabel="Skip for now"
      onBack={() => router.back()}
      onSkip={skipTravelDocs}
      footer={
        <View style={{ gap: 12 }}>
          <Button
            label="Continue to Summary"
            variant="primary"
            onPress={goToSummary}
          />
          <Button
            label="Skip & Decide later"
            variant="outline"
            onPress={skipTravelDocs}
          />
        </View>
      }
    >
      <View style={{ paddingBottom: metrics.contentBottom }}>
        <View
          style={[
            styles.packageCard,
            {
              padding: metrics.cardPadding,
              paddingTop: metrics.cardPadding + 10,
              borderColor: services.completePackage ? '#386EFF' : '#e8ecf5',
              borderWidth: services.completePackage ? 2 : 1,
            },
          ]}
        >
          <View style={styles.recommendedBadge}>
            <Ionicons name="star" size={11} color="#1f9d55" />
            <Text style={styles.recommendedText}>Recommended</Text>
          </View>

          <Pressable accessibilityRole="button" onPress={toggleCompletePackage}>
            <View style={styles.packageHeader}>
              <View
                style={[
                  styles.iconWrap,
                  { width: metrics.iconSize, height: metrics.iconSize },
                ]}
              >
                <Ionicons
                  name="gift-outline"
                  size={metrics.iconGlyph}
                  color="#386EFF"
                />
              </View>

              <View style={styles.packageCopy}>
                <Text
                  style={[styles.packageTitle, { fontSize: metrics.titleSize }]}
                >
                  Complete Travel Package
                </Text>
                <Text
                  style={[
                    styles.packageSubtitle,
                    { fontSize: metrics.bodySize },
                  ]}
                >
                  Flight + Hotel + Insurance
                </Text>
              </View>

              <ServiceRadio
                selected={services.completePackage}
                size={metrics.checkboxSize}
              />
            </View>
          </Pressable>

          <View style={[styles.featureRow, { marginTop: metrics.cardGap }]}>
            <FeaturePill
              icon="airplane-outline"
              label="Flight Reservation"
              compact={metrics.compact}
            />
            <FeaturePill
              icon="bed-outline"
              label="Hotel Confirmation"
              compact={metrics.compact}
            />
            <FeaturePill
              icon="shield-checkmark-outline"
              label="Travel Insurance"
              compact={metrics.compact}
            />
          </View>

          <View style={[styles.priceRow, { marginTop: metrics.cardGap }]}>
            <Text style={styles.priceLabel}>Package Price</Text>
            <Text style={styles.priceValue}>
              <Text style={styles.priceAmount}>
                ${TRAVEL_SERVICE_PRICES.completePackage}
              </Text>
              <Text style={styles.priceSuffix}> /travellers</Text>
            </Text>
          </View>
        </View>

        <View
          style={[styles.dividerRow, { marginVertical: metrics.sectionGap }]}
        >
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Or choose individually</Text>
          <View style={styles.dividerLine} />
        </View>

        <View style={{ gap: metrics.cardGap }}>
          <IndividualCard
            icon="airplane-outline"
            iconBg="#eef3ff"
            iconColor="#386EFF"
            title="Flight Reservation"
            subtitle="Embassy-ready itinerary with PNR"
            price={TRAVEL_SERVICE_PRICES.flight}
            selected={services.flight}
            metrics={metrics}
            onPress={() => selectIndividual('flight')}
          />
          <IndividualCard
            icon="bed-outline"
            iconBg="#fff3e6"
            iconColor="#e67e22"
            title="Hotel Booking"
            subtitle="Confirmed hotel booking for your stay"
            price={TRAVEL_SERVICE_PRICES.hotel}
            selected={services.hotel}
            metrics={metrics}
            onPress={() => selectIndividual('hotel')}
          />
          <IndividualCard
            icon="shield-checkmark-outline"
            iconBg="#e8f7ee"
            iconColor="#1f9d55"
            title="Travel Insurance"
            subtitle="Schengen-compliant travel insurance"
            price={TRAVEL_SERVICE_PRICES.insurance}
            selected={services.insurance}
            metrics={metrics}
            onPress={() => selectIndividual('insurance')}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setExpandedDeals((current) => !current)}
          style={[styles.dealsToggle, { marginTop: metrics.sectionGap }]}
        >
          <Text
            style={[styles.dealsToggleText, { fontSize: metrics.titleSize }]}
          >
            View More Package Deals ({PACKAGE_DEALS.length})
          </Text>
          <Ionicons
            name={expandedDeals ? 'chevron-up' : 'chevron-down'}
            size={18}
            color="#8c95ac"
          />
        </Pressable>

        {expandedDeals ? (
          <View style={{ gap: metrics.cardGap, marginTop: metrics.cardGap }}>
            {PACKAGE_DEALS.map((deal) => {
              const selected = services.packageDealId === deal.id;

              return (
                <View
                  key={deal.id}
                  style={[
                    styles.dealCard,
                    { padding: metrics.cardPadding },
                    selected && styles.dealCardSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        width: metrics.iconSize,
                        height: metrics.iconSize,
                        marginRight: 12,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        deal.icon === 'bed' ? 'bed-outline' : 'airplane-outline'
                      }
                      size={metrics.iconGlyph}
                      color="#386EFF"
                    />
                  </View>

                  <View style={styles.dealCopy}>
                    <Text
                      style={[
                        styles.dealTitle,
                        { fontSize: metrics.titleSize },
                      ]}
                    >
                      {deal.title}
                    </Text>
                    <Text
                      style={[
                        styles.dealSubtitle,
                        { fontSize: metrics.bodySize },
                      ]}
                    >
                      {deal.subtitle}
                    </Text>
                    <Text style={styles.dealPrice}>
                      ${deal.price}
                      <Text style={styles.dealPriceSuffix}> / traveller</Text>
                    </Text>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => selectPackageDeal(deal.id)}
                    style={[
                      styles.dealButton,
                      selected
                        ? styles.dealButtonSelected
                        : styles.dealButtonOutline,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dealButtonText,
                        selected && styles.dealButtonTextSelected,
                      ]}
                    >
                      {selected ? '✓ Selected' : 'Select'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ) : null}
      </View>
    </OnboardingShell>
  );
}

function FeaturePill({
  icon,
  label,
  compact,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  compact: boolean;
}) {
  return (
    <View style={styles.featurePill}>
      <Ionicons name={icon} size={compact ? 14 : 16} color="#386EFF" />
      <Text
        style={[styles.featurePillText, { fontSize: compact ? 9 : 10 }]}
        numberOfLines={2}
      >
        {label}
      </Text>
    </View>
  );
}

function IndividualCard({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  price,
  selected,
  metrics,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  price: number;
  selected: boolean;
  metrics: {
    iconSize: number;
    iconGlyph: number;
    cardPadding: number;
    titleSize: number;
    bodySize: number;
    checkboxSize: number;
  };
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.individualCard,
        {
          padding: metrics.cardPadding,
          borderColor: selected ? '#b8ccff' : '#e8ecf5',
          backgroundColor: selected ? '#f7faff' : '#fff',
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          {
            width: metrics.iconSize,
            height: metrics.iconSize,
            backgroundColor: iconBg,
            marginRight: 12,
          },
        ]}
      >
        <Ionicons name={icon} size={metrics.iconGlyph} color={iconColor} />
      </View>

      <View style={styles.individualCopy}>
        <Text style={[styles.individualTitle, { fontSize: metrics.titleSize }]}>
          {title}
        </Text>
        <Text
          style={[styles.individualSubtitle, { fontSize: metrics.bodySize }]}
        >
          {subtitle}
        </Text>
        <Text style={styles.individualPrice}>
          ${price}
          <Text style={styles.individualPriceSuffix}> /traveller</Text>
        </Text>
      </View>

      <ServiceRadio selected={selected} size={metrics.checkboxSize} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  packageCard: {
    borderRadius: 18,
    backgroundColor: '#fff',
    position: 'relative',
  },
  recommendedBadge: {
    position: 'absolute',
    top: -11,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#b8e6c6',
    borderRadius: 999,
    backgroundColor: '#edf9f0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    zIndex: 1,
  },
  recommendedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1f9d55',
  },
  packageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconWrap: {
    borderRadius: 12,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  packageCopy: {
    flex: 1,
    paddingRight: 8,
  },
  packageTitle: {
    fontWeight: '700',
    color: '#1a1a2e',
  },
  packageSubtitle: {
    marginTop: 4,
    color: '#8c95ac',
    lineHeight: 18,
  },
  featureRow: {
    flexDirection: 'row',
    gap: 8,
  },
  featurePill: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#f5f8ff',
    paddingHorizontal: 6,
    paddingVertical: 10,
    gap: 6,
  },
  featurePillText: {
    textAlign: 'center',
    color: '#5c6478',
    lineHeight: 13,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#e8ecf5',
    paddingTop: 14,
  },
  priceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  priceValue: {
    color: '#386EFF',
  },
  priceAmount: {
    fontSize: 22,
    fontWeight: '700',
  },
  priceSuffix: {
    fontSize: 13,
    fontWeight: '500',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e8ecf5',
  },
  dividerText: {
    fontSize: 13,
    color: '#8c95ac',
  },
  individualCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
  },
  individualCopy: {
    flex: 1,
    paddingRight: 10,
  },
  individualTitle: {
    fontWeight: '700',
    color: '#1a1a2e',
  },
  individualSubtitle: {
    marginTop: 3,
    color: '#8c95ac',
    lineHeight: 17,
  },
  individualPrice: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
    color: '#386EFF',
  },
  individualPriceSuffix: {
    fontWeight: '500',
    color: '#386EFF',
  },
  radio: {
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  radioDot: {
    backgroundColor: '#386EFF',
  },
  dealsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  dealsToggleText: {
    fontWeight: '700',
    color: '#1a1a2e',
    flex: 1,
    paddingRight: 12,
  },
  dealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  dealCardSelected: {
    borderColor: '#b8ccff',
    borderWidth: 2,
    backgroundColor: '#f7faff',
  },
  dealCopy: {
    flex: 1,
    paddingRight: 8,
  },
  dealTitle: {
    fontWeight: '700',
    color: '#1a1a2e',
  },
  dealSubtitle: {
    marginTop: 2,
    color: '#8c95ac',
  },
  dealPrice: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '700',
    color: '#386EFF',
  },
  dealPriceSuffix: {
    fontWeight: '500',
  },
  dealButton: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 88,
    alignItems: 'center',
  },
  dealButtonSelected: {
    backgroundColor: '#386EFF',
  },
  dealButtonOutline: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#386EFF',
  },
  dealButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#386EFF',
  },
  dealButtonTextSelected: {
    color: '#fff',
  },
});
