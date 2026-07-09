import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  resolveSlotsHorizontalPadding,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';

import SlotsFilterIcon from '../../../../assets/slots/slots-filter-icon.svg';

type AppointmentSlotsSearchRowProps = {
  value: string;
  onChangeText: (value: string) => void;
  onFilterPress: () => void;
};

export function AppointmentSlotsSearchRow({
  value,
  onChangeText,
  onFilterPress,
}: AppointmentSlotsSearchRowProps) {
  const { width } = useWindowDimensions();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const fieldHeight = scaleSlotsSize(width, 48);
  const iconSize = scaleSlotsSize(width, 18);

  return (
    <View
      style={[
        styles.container,
        {
          paddingHorizontal: horizontalPadding,
          marginBottom: scaleSlotsSize(width, 12),
          gap: scaleSlotsSize(width, 10),
        },
      ]}
    >
      <View
        style={[
          styles.searchField,
          {
            height: fieldHeight,
            borderRadius: scaleSlotsSize(width, 14),
            paddingHorizontal: scaleSlotsSize(width, 14),
            gap: scaleSlotsSize(width, 10),
          },
        ]}
      >
        <Ionicons name="search-outline" size={iconSize} color="#8c95ac" />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Where would you like to travel?"
          placeholderTextColor="#A0A8BC"
          style={[styles.input, { fontSize: scaleSlotsSize(width, 14) }]}
          returnKeyType="search"
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Filter slots"
        onPress={onFilterPress}
        style={[
          styles.filterButton,
          {
            width: fieldHeight,
            height: fieldHeight,
            borderRadius: scaleSlotsSize(width, 14),
          },
        ]}
      >
        <SlotsFilterIcon width={iconSize} height={iconSize} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#1a1a2e',
    paddingVertical: 0,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
