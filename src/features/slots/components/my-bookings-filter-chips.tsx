import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
} from 'react-native';

import { scaleSlotsSize } from '@/features/slots/constants/slotsLayout';
import type { MyBookingFilter } from '@/features/slots/types/appointmentSlots';

type MyBookingsFilterChipsProps = {
  filters: { id: MyBookingFilter; label: string }[];
  activeFilter: MyBookingFilter;
  onFilterChange: (filter: MyBookingFilter) => void;
};

export function MyBookingsFilterChips({
  filters,
  activeFilter,
  onFilterChange,
}: MyBookingsFilterChipsProps) {
  const { width } = useWindowDimensions();
  const chipPaddingH = scaleSlotsSize(width, 14);
  const chipPaddingV = scaleSlotsSize(width, 8);
  const chipFontSize = scaleSlotsSize(width, 12);
  const chipRadius = scaleSlotsSize(width, 12);
  const chipGap = scaleSlotsSize(width, 8);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, { gap: chipGap }]}
    >
      {filters.map((filter) => {
        const isActive = filter.id === activeFilter;

        return (
          <Pressable
            key={filter.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onFilterChange(filter.id)}
            style={[
              styles.chip,
              {
                paddingHorizontal: chipPaddingH,
                paddingVertical: chipPaddingV,
                borderRadius: chipRadius,
              },
              isActive ? styles.chipActive : styles.chipInactive,
            ]}
          >
            <Text
              style={[
                styles.chipLabel,
                { fontSize: chipFontSize },
                isActive ? styles.chipLabelActive : styles.chipLabelInactive,
              ]}
            >
              {filter.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: 2,
  },
  chip: {
    borderWidth: 1,
  },
  chipActive: {
    borderColor: '#386EFF',
    backgroundColor: '#EEF2FF',
  },
  chipInactive: {
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
  },
  chipLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
  },
  chipLabelActive: {
    color: '#386EFF',
  },
  chipLabelInactive: {
    color: '#8c95ac',
  },
});
