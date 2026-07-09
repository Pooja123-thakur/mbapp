import { Image, StyleSheet, View } from 'react-native';

import { normalizeAlpha2Code } from '@/features/onboarding/utils/countryFlag';

type SlotCountryFlagProps = {
  alpha2: string;
  size?: number;
};

export function SlotCountryFlag({ alpha2, size = 44 }: SlotCountryFlagProps) {
  const code = normalizeAlpha2Code(alpha2).toLowerCase();

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Image
        source={{ uri: `https://flagcdn.com/w160/${code}.png` }}
        style={styles.image}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#F3F5FA',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
