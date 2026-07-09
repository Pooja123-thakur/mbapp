import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import {
  resolveSlotsHorizontalPadding,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';

import AppointmentSlotsIcon from '../../../../assets/slots/appointment-slots-icon.svg';

export function AppointmentSlotsHeader() {
  const { width } = useWindowDimensions();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const iconWidth = scaleSlotsSize(width, 118);
  const iconHeight = scaleSlotsSize(width, 63);
  const iconOverlap = scaleSlotsSize(width, 45);

  return (
    <View style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
      <View style={[styles.iconWrap, { marginRight: -iconOverlap }]}>
        <AppointmentSlotsIcon width={iconWidth} height={iconHeight} />
      </View>
      <View style={styles.copy}>
        <Text
          style={[
            styles.title,
            {
              fontSize: scaleSlotsSize(width, 22),
              lineHeight: scaleSlotsSize(width, 28),
            },
          ]}
        >
          Appointment Slots
        </Text>
        <Text
          style={[
            styles.subtitle,
            {
              marginTop: scaleSlotsSize(width, 6),
              fontSize: scaleSlotsSize(width, 13),
              lineHeight: scaleSlotsSize(width, 19),
            },
          ]}
        >
          Check real-time Schengen appointment availability and book your slot
          with ease.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 8,
    paddingBottom: 12,
  },
  iconWrap: {},
  copy: {
    flex: 1,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#6D7482',
  },
});
