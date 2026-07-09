import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { toast } from '@/components/ui/toast';
import { scaleHomeSize } from '@/features/home/constants/homeLayout';
import type { HomeSchengenCountry } from '@/features/home/types/homeDashboard';

type HomeSchengenCountriesSectionProps = {
  countries: HomeSchengenCountry[];
  screenWidth: number;
  onPressViewAll?: () => void;
  onPressCountry?: (country: HomeSchengenCountry) => void;
};

export function HomeSchengenCountriesSection({
  countries,
  screenWidth,
  onPressViewAll,
  onPressCountry,
}: HomeSchengenCountriesSectionProps) {
  if (countries.length === 0) {
    return null;
  }

  const cardWidth = scaleHomeSize(screenWidth, 132);
  const cardHeight = scaleHomeSize(screenWidth, 168);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore Schengen Countries</Text>
        <Pressable accessibilityRole="button" onPress={onPressViewAll}>
          <Text style={styles.link}>View All {'>'}</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {countries.map((country) => (
          <Pressable
            key={country.id}
            accessibilityRole="button"
            onPress={() =>
              onPressCountry?.(country) ??
              toast.info(`${country.name} guide coming soon.`)
            }
            style={[styles.card, { width: cardWidth, height: cardHeight }]}
          >
            <Image
              source={country.image}
              style={styles.image}
              resizeMode="cover"
            />
            <View style={styles.overlay} />
            <View style={styles.labelRow}>
              <Text style={styles.countryName}>{country.name}</Text>
              <Ionicons name="chevron-forward" size={14} color="#fff" />
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  link: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  row: {
    gap: 12,
    paddingRight: 4,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 12,
    zIndex: 1,
  },
  countryName: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
  },
});
