import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  resolveSlotsHorizontalPadding,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';

type AppointmentSlotsSectionHeaderProps = {
  title: string;
  onViewAll?: () => void;
};

export function AppointmentSlotsSectionHeader({
  title,
  onViewAll,
}: AppointmentSlotsSectionHeaderProps) {
  const { width } = useWindowDimensions();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);

  return (
    <View
      style={[
        styles.container,
        {
          paddingHorizontal: horizontalPadding,
          marginBottom: scaleSlotsSize(width, 10),
        },
      ]}
    >
      <Text style={[styles.title, { fontSize: scaleSlotsSize(width, 18) }]}>
        {title}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onViewAll}
        style={styles.viewAllButton}
      >
        <Text
          style={[styles.viewAllText, { fontSize: scaleSlotsSize(width, 13) }]}
        >
          View All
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
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewAllText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
