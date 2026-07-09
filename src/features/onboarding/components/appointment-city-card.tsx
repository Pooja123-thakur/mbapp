import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AppointmentCity } from '@/features/onboarding/constants/appointmentCities';

type AppointmentCityCardProps = {
  city: AppointmentCity;
  onPress: () => void;
};

export function AppointmentCityCard({
  city,
  onPress,
}: AppointmentCityCardProps) {
  const actionLabel =
    city.status === 'unavailable'
      ? 'Let Us Find a Slot'
      : 'View Available time';

  return (
    <View style={[styles.card, { borderColor: `${city.themeColor}33` }]}>
      <View style={[styles.iconWrap, { backgroundColor: city.iconBg }]}>
        <Ionicons name={city.icon} size={22} color={city.iconColor} />
      </View>

      <Text style={styles.cityName}>{city.name}</Text>
      <Text style={styles.availability}>{city.availabilityLabel}</Text>

      <View style={styles.footer}>
        <Text style={[styles.slotsLabel, { color: city.themeColor }]}>
          <Text style={styles.slotsCount}>{city.slots}</Text>
          {'  '}Slots
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={[styles.actionButton, { backgroundColor: city.themeColor }]}
        >
          <Text style={styles.actionButtonText}>{actionLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '46%',
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: '#fff',
    padding: 14,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  availability: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: '#8c95ac',
  },
  footer: {
    marginTop: 12,
    gap: 10,
  },
  slotsLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  slotsCount: {
    fontSize: 18,
    fontWeight: '700',
  },
  actionButton: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
});
