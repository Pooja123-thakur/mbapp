import { Ionicons } from '@expo/vector-icons';
import { type ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import {
  calculateOrderTotal,
  getOrderBreakdown,
} from '@/features/onboarding/constants/travelServices';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import { formatTravelDateRangeWithDays } from '@/features/onboarding/utils/formatTravelDateRange';

type OrderDetailsModalProps = {
  visible: boolean;
  onClose: () => void;
  onEditOrder?: () => void;
};

const SERVICE_LABEL_OVERRIDES: Record<string, string> = {
  'Slot Search Service': 'VFS Slot Search Service',
  'Complete Travel Package': 'Complete Travel Document Package',
};

export function OrderDetailsModal({
  visible,
  onClose,
  onEditOrder,
}: OrderDetailsModalProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tripType = useOnboardingStore((s) => s.tripType);
  const destinationCountry = useOnboardingStore((s) => s.destinationCountry);
  const guideCountry = useOnboardingStore((s) => s.guideCountry);
  const travelStart = useOnboardingStore((s) => s.travelStart);
  const travelEnd = useOnboardingStore((s) => s.travelEnd);
  const appointment = useVisaApplicationStore((s) => s.appointment);
  const hasSelectedAppointment = Boolean(appointment?.dateIso);
  const travellers = useVisaApplicationStore((s) => s.travellers);
  const services = useVisaApplicationStore((s) => s.services);

  const country = guideCountry ?? destinationCountry;
  const countryName = country?.name ?? 'France';
  const visaTypeLabel =
    tripType === 'multi' ? 'Multi-Country Visa' : 'Single Country Visa';
  const travellerCount = Math.max(travellers.length, 1);
  const subtotal = calculateOrderTotal(services, travellerCount, {
    includeSlotSearch: !hasSelectedAppointment,
  });
  const taxes = 0;
  const total = subtotal + taxes;

  const travelDatesLabel = formatTravelDateRangeWithDays(
    travelStart,
    travelEnd,
  );

  const serviceLines = getOrderBreakdown(services, travellerCount, {
    includeSlotSearch: !hasSelectedAppointment,
  })
    .filter((line) => line.amount !== 'free')
    .map((line) => ({
      label: SERVICE_LABEL_OVERRIDES[line.label] ?? line.label,
      amount: line.amount as number,
    }));

  const vfsCenterLabel = hasSelectedAppointment
    ? `${appointment.cityName} VFS Global Center`
    : 'VFS center to be assigned';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close order details"
          style={styles.backdrop}
          onPress={onClose}
        />

        <View
          style={[
            styles.sheet,
            {
              maxHeight: height * 0.92,
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
          <View style={styles.headerRow}>
            <Text style={styles.title}>Order Details</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={18} color="#5b6bff" />
            </Pressable>
          </View>

          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <DetailCard>
              <SectionHeader
                icon="document-text-outline"
                iconBg="#eef3ff"
                iconColor="#386EFF"
                title="Visa Application"
                titleColor="#5c6478"
              />
              <View style={styles.cardBody}>
                <DetailRow
                  label={`${countryName} Visa`}
                  value={visaTypeLabel}
                />
                <DetailRow label="VFS Center" value={vfsCenterLabel} />
                <DetailRow label="Travel Dates" value={travelDatesLabel} />
                {hasSelectedAppointment ? (
                  <DetailRow
                    label="Appointment Slot"
                    value={`${appointment.dayLabel}, ${appointment.dateLabel} · ${appointment.timingPeriod} (${appointment.timeLabel})`}
                  />
                ) : null}
              </View>
            </DetailCard>

            <DetailCard>
              <SectionHeader
                icon="person-outline"
                iconBg="#eef3ff"
                iconColor="#386EFF"
                title="Traveller"
                titleColor="#5c6478"
                trailing={`${travellerCount} Traveller${travellerCount === 1 ? '' : 's'}`}
              />
              <View style={styles.cardBody}>
                {travellers.map((traveller) => (
                  <View key={traveller.id} style={styles.travellerBlock}>
                    <Text style={styles.travellerName}>
                      {traveller.firstName} {traveller.lastName}
                    </Text>
                    <Text style={styles.travellerMeta}>
                      Passport ending – {traveller.passportNumber.slice(-4)}
                    </Text>
                  </View>
                ))}
              </View>
            </DetailCard>

            <DetailCard>
              <SectionHeader
                icon="clipboard-outline"
                iconBg="#e8f7ee"
                iconColor="#1f9d55"
                title="Selected Services"
                titleColor="#5c7a68"
              />
              <View style={styles.cardBody}>
                {serviceLines.map((line) => (
                  <View key={line.label} style={styles.serviceRow}>
                    <View style={styles.serviceLeft}>
                      <Ionicons
                        name="information-circle-outline"
                        size={14}
                        color="#8c95ac"
                      />
                      <Text style={styles.serviceLabel} numberOfLines={2}>
                        {line.label}
                      </Text>
                    </View>
                    <Text style={styles.serviceAmount}>
                      ${line.amount.toLocaleString('en-US')}
                    </Text>
                  </View>
                ))}
              </View>
            </DetailCard>

            <View style={styles.tintedCard}>
              <DetailRow
                label="Subtotal"
                value={`$${subtotal.toLocaleString('en-US')}`}
                valueMuted
              />
              <DetailRow
                label="Taxes & Fees"
                value={`$${taxes.toLocaleString('en-US')}`}
                valueMuted
              />
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Payable</Text>
                <Text style={styles.totalValue}>
                  ${total.toLocaleString('en-US')}
                </Text>
              </View>
            </View>

            <View style={styles.tintedCard}>
              <View style={styles.editRow}>
                <View style={styles.editCopy}>
                  <Text style={styles.editTitle}>
                    Need changes to your order?
                  </Text>
                  <Text style={styles.editSubtitle}>
                    You can go back and edit your order details.
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  style={styles.editButton}
                  onPress={() => {
                    onClose();
                    onEditOrder?.();
                  }}
                >
                  <Text style={styles.editButtonText}>Edit Order</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function DetailCard({ children }: { children: ReactNode }) {
  return <View style={styles.detailCard}>{children}</View>;
}

function SectionHeader({
  icon,
  iconBg,
  iconColor,
  title,
  titleColor,
  trailing,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  titleColor: string;
  trailing?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderLeft}>
        <View style={[styles.sectionIcon, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={16} color={iconColor} />
        </View>
        <Text style={[styles.sectionTitle, { color: titleColor }]}>
          {title}
        </Text>
      </View>
      {trailing ? <Text style={styles.sectionTrailing}>{trailing}</Text> : null}
    </View>
  );
}

function DetailRow({
  label,
  value,
  valueMuted,
}: {
  label: string;
  value: string;
  valueMuted?: boolean;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text
        style={[styles.detailValue, valueMuted && styles.detailValueMuted]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: ONBOARDING_LAYOUT.summaryScreenBackground,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: ONBOARDING_LAYOUT.summaryScreenBackground,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 12,
  },
  detailCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionTrailing: {
    fontSize: 12,
    color: '#8c95ac',
  },
  cardBody: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  detailValue: {
    flex: 1,
    fontSize: 13,
    color: '#5c6478',
    textAlign: 'right',
  },
  detailValueMuted: {
    color: '#8c95ac',
    fontWeight: '500',
  },
  travellerBlock: {
    gap: 2,
  },
  travellerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  travellerMeta: {
    fontSize: 12,
    color: '#8c95ac',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  serviceLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    flex: 1,
  },
  serviceLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  serviceAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  tintedCard: {
    borderRadius: 16,
    backgroundColor: '#f4f8ff',
    padding: 14,
    gap: 10,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#386EFF',
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editCopy: {
    flex: 1,
    gap: 4,
  },
  editTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  editSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: '#8c95ac',
  },
  editButton: {
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#b8ccff',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#386EFF',
  },
});
