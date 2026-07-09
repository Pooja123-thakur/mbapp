import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SlotCountryFlag } from '@/features/slots/components/slot-country-flag';

export type AppointmentSlotCardVariant = 'available' | 'booking' | 'alert';

type AppointmentSlotCardProps = {
  variant: AppointmentSlotCardVariant;
  countryName: string;
  alpha2: string;
  vacLabel: string;
  earliestDateLabel?: string;
  flagSize?: number;
  onPress?: () => void;
};

function StatusBadge({ variant }: { variant: AppointmentSlotCardVariant }) {
  if (variant === 'available') {
    return (
      <View style={[styles.badge, styles.badgeAvailable]}>
        <Text style={styles.badgeAvailableText}>Available</Text>
      </View>
    );
  }

  if (variant === 'booking') {
    return (
      <View style={[styles.badge, styles.badgeBooking]}>
        <Text style={styles.badgeBookingText}>Booked</Text>
      </View>
    );
  }

  return (
    <View style={[styles.badge, styles.badgeAlert]}>
      <Text style={styles.badgeAlertText}>Get alert</Text>
    </View>
  );
}

function MonitorCopy() {
  return (
    <Text style={styles.monitorText}>
      We monitor <Text style={styles.monitorHighlight}>24/7</Text> and alert you{' '}
      <Text style={styles.monitorHighlight}>instantly</Text>.
    </Text>
  );
}

export function AppointmentSlotCard({
  variant,
  countryName,
  alpha2,
  vacLabel,
  earliestDateLabel,
  flagSize = 44,
  onPress,
}: AppointmentSlotCardProps) {
  const isAlert = variant === 'alert';
  const isBooking = variant === 'booking';

  return (
    <View style={styles.card}>
      <StatusBadge variant={variant} />

      <SlotCountryFlag alpha2={alpha2} size={flagSize} />

      <Text style={styles.countryName}>{countryName}</Text>

      {isAlert ? (
        <>
          <Text style={styles.alertLead}>
            We&apos;ll notify you when slot open
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={14} color="#333740" />
            <MonitorCopy />
          </View>
        </>
      ) : (
        <>
          <Text style={styles.metaLabel}>Earliest Appointment</Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={14} color="#333740" />
            <Text style={styles.dateText}>{earliestDateLabel}</Text>
          </View>
        </>
      )}

      <View style={styles.locationRow}>
        <Ionicons name="location-outline" size={14} color="#333740" />
        <Text style={styles.locationText}>{vacLabel}</Text>
      </View>

      <View style={styles.divider} />

      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={[
          styles.ctaButton,
          isAlert && styles.ctaButtonAlert,
          isBooking && styles.ctaButtonBooking,
        ]}
      >
        {isAlert ? (
          <Ionicons name="notifications-outline" size={16} color="#E67E22" />
        ) : null}
        <Text
          style={[
            styles.ctaText,
            isAlert && styles.ctaTextAlert,
            isBooking && styles.ctaTextBooking,
          ]}
        >
          {isAlert ? 'Get Alert' : isBooking ? 'View Booking' : 'Book Slot'}
        </Text>
      </Pressable>
    </View>
  );
}

const CARD_RADIUS = 12;

const styles = StyleSheet.create({
  card: {
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderBottomLeftRadius: 12,
    borderTopRightRadius: CARD_RADIUS - 1,
  },
  badgeAvailable: {
    backgroundColor: '#1f9d55',
  },
  badgeAvailableText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  badgeBooking: {
    backgroundColor: '#386EFF',
  },
  badgeBookingText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  badgeAlert: {
    backgroundColor: '#E67E22',
  },
  badgeAlertText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  countryName: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginTop: 10,
    marginBottom: 8,
  },
  metaLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    marginBottom: 6,
  },
  alertLead: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 8,
  },
  dateText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  monitorText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  monitorHighlight: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  divider: {
    height: 1,
    borderStyle: 'dashed',
    borderTopWidth: 1,
    borderColor: '#E8ECF5',
    marginBottom: 12,
  },
  ctaButton: {
    minHeight: 32,
    borderRadius: 8,
    backgroundColor: '#386EFF',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  ctaButtonAlert: {
    backgroundColor: '#FFF8F2',
    borderWidth: 1,
    borderColor: '#F5C9A2',
  },
  ctaButtonBooking: {
    backgroundColor: '#F3F7FF',
    borderWidth: 1,
    borderColor: '#C8D8FF',
  },
  ctaText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  ctaTextAlert: {
    color: '#E67E22',
  },
  ctaTextBooking: {
    color: '#386EFF',
  },
});
