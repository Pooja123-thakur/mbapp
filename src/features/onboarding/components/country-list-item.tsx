import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { ONBOARDING_SELECTION } from '@/features/onboarding/constants/selectionState';
import type { Country } from '@/features/onboarding/types/country';

type CountryListItemProps = {
  country: Country;
  selected: boolean;
  onPress: () => void;
};

export function CountryListItem({
  country,
  selected,
  onPress,
}: CountryListItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className="flex-row items-center justify-between rounded-xl border px-4 py-3"
      style={{
        borderColor: selected
          ? ONBOARDING_SELECTION.selectedBorder
          : ONBOARDING_SELECTION.idleBorder,
        backgroundColor: selected ? ONBOARDING_SELECTION.selectedBg : '#fff',
      }}
    >
      <View className="flex-row items-center gap-3">
        <CountryFlag alpha2={country.alpha2} size="md" />
        <View>
          <Text
            className="text-[15px] font-medium"
            style={{ color: selected ? '#2d5fe8' : '#1a1a2e' }}
          >
            {country.name}
          </Text>
          <Text className="text-xs text-ink-muted">{country.alpha2}</Text>
        </View>
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={20} color="#386EFF" />
      ) : null}
    </Pressable>
  );
}
