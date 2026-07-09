import { Ionicons } from '@expo/vector-icons';
import { Clock3, MapPinPlus } from 'lucide-react-native';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { BookingProgressStepper } from '@/features/slots/components/booking-progress-stepper';
import { SlotCountryFlag } from '@/features/slots/components/slot-country-flag';
import { SlotsDashedDivider } from '@/features/slots/components/slots-dashed-divider';
import { scaleSlotsSize } from '@/features/slots/constants/slotsLayout';
import type {
  BookingProgressStepKey,
  BookingStatus,
} from '@/features/slots/types/appointmentSlots';

type MyBookingCardProps = {
  countryName: string;
  alpha2: string;
  visaCenter: string;
  createdLabel: string;
  statusLabel: string;
  status: BookingStatus;
  currentStep: BookingProgressStepKey;
  onViewProgress?: () => void;
};

function resolveStatusBadgeStyle(status: BookingStatus) {
  if (status === 'secured') {
    return {
      container: styles.statusBadgeSecured,
      text: styles.statusBadgeTextSecured,
    };
  }

  if (status === 'completed') {
    return {
      container: styles.statusBadgeCompleted,
      text: styles.statusBadgeTextCompleted,
    };
  }

  return {
    container: styles.statusBadgePending,
    text: styles.statusBadgeTextPending,
  };
}

function MetaRow({
  icon,
  label,
  width,
}: {
  icon: 'location' | 'clock';
  label: string;
  width: number;
}) {
  const iconSize = scaleSlotsSize(width, 14);
  const IconComponent = icon === 'location' ? MapPinPlus : Clock3;

  return (
    <View style={styles.metaRow}>
      <IconComponent color="#386EFF" size={iconSize} strokeWidth={2} />
      <Text
        style={[styles.metaText, { fontSize: scaleSlotsSize(width, 12) }]}
        numberOfLines={2}
      >
        {label}
      </Text>
    </View>
  );
}

export function MyBookingCard({
  countryName,
  alpha2,
  visaCenter,
  createdLabel,
  statusLabel,
  status,
  currentStep,
  onViewProgress,
}: MyBookingCardProps) {
  const { width } = useWindowDimensions();
  const flagSize = scaleSlotsSize(width, 48);
  const badgeStyle = resolveStatusBadgeStyle(status);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <SlotCountryFlag alpha2={alpha2} size={flagSize} />

        <View style={styles.cardHeaderContent}>
          <View style={styles.titleRow}>
            <Text
              style={[
                styles.countryTitle,
                { fontSize: scaleSlotsSize(width, 15) },
              ]}
              numberOfLines={1}
            >
              {countryName} visa
            </Text>
            <View style={[styles.statusBadge, badgeStyle.container]}>
              <Text style={[styles.statusBadgeText, badgeStyle.text]}>
                {statusLabel}
              </Text>
            </View>
          </View>

          <View style={styles.metaBlock}>
            <MetaRow
              icon="location"
              label={`Visa Center : ${visaCenter}`}
              width={width}
            />
            <MetaRow icon="clock" label={createdLabel} width={width} />
          </View>
        </View>
      </View>

      <BookingProgressStepper currentStep={currentStep} />

      <SlotsDashedDivider style={styles.divider} />

      <Pressable
        accessibilityRole="button"
        onPress={onViewProgress}
        style={styles.viewProgressButton}
      >
        <Text
          style={[
            styles.viewProgressText,
            { fontSize: scaleSlotsSize(width, 13) },
          ]}
        >
          View progress
        </Text>
        <Ionicons
          name="chevron-forward"
          size={scaleSlotsSize(width, 14)}
          color="#386EFF"
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    padding: 14,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  cardHeaderContent: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  countryTitle: {
    flex: 1,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 0,
  },
  statusBadgeSecured: {
    backgroundColor: '#E7F6E5',
  },
  statusBadgePending: {
    backgroundColor: '#FFF4E8',
  },
  statusBadgeCompleted: {
    backgroundColor: '#EEF2FF',
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
  },
  statusBadgeTextSecured: {
    color: '#0DA500',
  },
  statusBadgeTextPending: {
    color: '#E67E22',
  },
  statusBadgeTextCompleted: {
    color: '#386EFF',
  },
  metaBlock: {
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#6D7482',
  },
  divider: {
    marginBottom: 10,
  },
  viewProgressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  viewProgressText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
