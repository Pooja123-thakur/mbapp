import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  type RecommendedDestination,
  resolveExploreDestinationCardImageHeight,
} from '@/features/explore/constants/exploreHomeData';
import { CountryFlag } from '@/features/onboarding/components/country-flag';

type ExploreDestinationCardProps = {
  destination: RecommendedDestination;
  onPressViewGuide?: () => void;
};

export function ExploreDestinationCard({
  destination,
  onPressViewGuide,
}: ExploreDestinationCardProps) {
  const { width } = useWindowDimensions();
  const imageHeight = useMemo(
    () => resolveExploreDestinationCardImageHeight(width),
    [width],
  );

  return (
    <View style={styles.card}>
      <View style={[styles.imageWrap, { height: imageHeight }]}>
        <Image
          source={destination.image}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.imageOverlay}>
          <View style={styles.imageHeader}>
            <CountryFlag alpha2={destination.alpha2} size="lg" />
            <View style={styles.headerCopy}>
              <Text style={styles.countryName}>{destination.name}</Text>
              <Text style={styles.slotText}>
                Slot Available: {destination.slotLabel}
              </Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <StatItem
              label="processing days"
              value={`${destination.processingDays} days`}
            />
            <StatItem
              label="Validate for"
              value={`${destination.validateDays} days`}
            />
            <StatItem label="Visa Type" value={destination.visaType} />
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.priceText}>
          Starting from:{' '}
          <Text style={styles.priceValue}>
            ${destination.startingPriceUsd.toLocaleString('en-US')}
          </Text>
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onPressViewGuide}
          style={styles.guideButton}
        >
          <Text style={styles.guideButtonText}>View Guide</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: '#fff',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  imageWrap: {
    backgroundColor: '#d8e4ff',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    gap: 10,
    padding: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
  },
  imageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  countryName: {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
  },
  slotText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.92)',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statItem: {
    flex: 1,
    minWidth: 0,
  },
  statLabel: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.75)',
    textTransform: 'lowercase',
  },
  statValue: {
    marginTop: 2,
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  priceText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  priceValue: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
  },
  guideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  guideButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
});
