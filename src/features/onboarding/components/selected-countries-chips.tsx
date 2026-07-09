import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import type { Country } from '@/features/onboarding/types/country';

type SelectedCountriesChipsProps = {
  countries: Country[];
  minSelection?: number;
  onRemove: (country: Country) => void;
};

export function SelectedCountriesChips({
  countries,
  minSelection = 0,
  onRemove,
}: SelectedCountriesChipsProps) {
  if (countries.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Selected</Text>
      <View style={styles.chipRow}>
        {countries.map((country) => {
          const canRemove = countries.length > minSelection;

          return (
            <View key={country.alpha2} style={styles.chip}>
              <CountryFlag alpha2={country.alpha2} size="sm" />
              <Text style={styles.chipText} numberOfLines={1}>
                {country.name}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${country.name}`}
                disabled={!canRemove}
                onPress={() => onRemove(country)}
                style={[
                  styles.removeButton,
                  !canRemove && styles.removeButtonDisabled,
                ]}
                hitSlop={6}
              >
                <Ionicons
                  name="close"
                  size={14}
                  color={canRemove ? '#386EFF' : '#b8c4e6'}
                />
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    borderWidth: 1,
    borderColor: '#c9d7ff',
    borderRadius: 999,
    backgroundColor: '#e8f0ff',
    paddingLeft: 8,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 6,
  },
  chipText: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#2d5fe8',
  },
  removeButton: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#fff',
  },
  removeButtonDisabled: {
    opacity: 0.5,
  },
});
