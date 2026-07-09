import { StyleSheet, Text, View } from 'react-native';

import { getFlagEmojiFromAlpha2 } from '@/features/onboarding/utils/countryFlag';

type CountryFlagProps = {
  alpha2: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'circle' | 'square';
};

const FLAG_SIZE = {
  sm: 16,
  md: 20,
  lg: 24,
} as const;

const CONTAINER_SIZE = {
  sm: 24,
  md: 30,
  lg: 40,
} as const;

const SQUARE_RADIUS = {
  sm: 6,
  md: 8,
  lg: 10,
} as const;

export function CountryFlag({
  alpha2,
  size = 'md',
  variant = 'circle',
}: CountryFlagProps) {
  const isSquare = variant === 'square';
  const containerSize = CONTAINER_SIZE[size];

  return (
    <View
      style={[
        styles.container,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: isSquare ? SQUARE_RADIUS[size] : containerSize / 2,
        },
      ]}
    >
      <Text
        style={{ fontSize: FLAG_SIZE[size], lineHeight: FLAG_SIZE[size] + 2 }}
      >
        {getFlagEmojiFromAlpha2(alpha2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5ff',
  },
});
