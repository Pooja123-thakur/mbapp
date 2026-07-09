import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import type { Country } from '@/features/onboarding/types/country';

type CountrySheetListItemProps = {
  country: Country;
  selected: boolean;
  onToggle: () => void;
};

export function CountrySheetListItem({
  country,
  selected,
  onToggle,
}: CountrySheetListItemProps) {
  return (
    <View className="mb-2.5 flex-row items-center rounded-2xl border border-[#e8ecf5] bg-white px-4 py-3">
      <CountryFlag alpha2={country.alpha2} size="md" />
      <Text className="ml-3 flex-1 text-[15px] font-medium text-ink">
        {country.name}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          selected ? `Remove ${country.name}` : `Add ${country.name}`
        }
        accessibilityState={{ selected }}
        onPress={onToggle}
        className={
          selected
            ? 'h-9 w-9 items-center justify-center rounded-xl bg-brand-500 active:bg-brand-600'
            : 'h-9 w-9 items-center justify-center rounded-xl bg-[#e8f0ff] active:bg-[#dce8ff]'
        }
      >
        <Ionicons
          name={selected ? 'checkmark' : 'add'}
          size={18}
          color={selected ? '#fff' : '#386EFF'}
        />
      </Pressable>
    </View>
  );
}
