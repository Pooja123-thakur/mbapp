import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { PopularAttraction } from '@/features/onboarding/types/visaDetails';
import { getAttractionDetails } from '@/features/onboarding/utils/getAttractionDetails';

const CARD_WIDTH = 156;
const CARD_GAP = 10;
const IMAGE_HEIGHT = 88;

type VisaGuidePopularAttractionsProps = {
  countryName: string;
  attractions: PopularAttraction[];
};

export function VisaGuidePopularAttractions({
  countryName,
  attractions,
}: VisaGuidePopularAttractionsProps) {
  const scrollRef = useRef<ScrollView>(null);
  const [activePage, setActivePage] = useState(0);

  const cards = useMemo(
    () =>
      attractions.map((item, index) => ({
        key: `${countryName}-${index}-${item.title.slice(0, 24)}`,
        details: getAttractionDetails(
          item.title,
          item.tip,
          item.image_url,
          item.icon,
        ),
      })),
    [attractions, countryName],
  );

  const pageCount = Math.max(cards.length, 1);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const pageWidth = CARD_WIDTH + CARD_GAP;
      const nextPage = Math.round(offsetX / pageWidth);
      setActivePage(Math.min(Math.max(nextPage, 0), pageCount - 1));
    },
    [pageCount],
  );

  const scrollByPage = (direction: -1 | 1) => {
    const nextPage = Math.min(
      Math.max(activePage + direction, 0),
      pageCount - 1,
    );
    scrollRef.current?.scrollTo({
      x: nextPage * (CARD_WIDTH + CARD_GAP),
      animated: true,
    });
    setActivePage(nextPage);
  };

  if (cards.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>
          <Text style={styles.titleEmoji}>🗺️ </Text>
          Popular Attractions in {countryName}
        </Text>

        <View style={styles.navGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous attractions"
            disabled={activePage <= 0}
            onPress={() => scrollByPage(-1)}
            style={[
              styles.navButton,
              activePage <= 0 && styles.navButtonDisabled,
            ]}
          >
            <Ionicons
              color={activePage <= 0 ? '#b8c0d4' : '#386EFF'}
              name="chevron-back"
              size={16}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next attractions"
            disabled={activePage >= pageCount - 1}
            onPress={() => scrollByPage(1)}
            style={[
              styles.navButton,
              activePage >= pageCount - 1 && styles.navButtonDisabled,
            ]}
          >
            <Ionicons
              color={activePage >= pageCount - 1 ? '#b8c0d4' : '#386EFF'}
              name="chevron-forward"
              size={16}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        decelerationRate="fast"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_GAP}
        contentContainerStyle={styles.track}
      >
        {cards.map(({ key, details }) => (
          <View key={key} style={styles.card}>
            {details.imageUrl ? (
              <Image
                source={{ uri: details.imageUrl }}
                style={styles.cardImage}
              />
            ) : (
              <View style={styles.cardEmojiWrap}>
                <Text style={styles.cardEmoji}>{details.icon ?? '📍'}</Text>
              </View>
            )}

            <View style={styles.cardBody}>
              <Text numberOfLines={2} style={styles.cardTitle}>
                {details.displayTitle}
              </Text>
              {details.subtitle ? (
                <Text numberOfLines={1} style={styles.cardSubtitle}>
                  {details.subtitle}
                </Text>
              ) : null}
              <Text numberOfLines={3} style={styles.cardTip}>
                {details.description}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {pageCount > 1 ? (
        <View style={styles.dots}>
          {Array.from({ length: pageCount }, (_, index) => (
            <View
              key={index}
              style={[styles.dot, activePage === index && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: '#1a2a44',
  },
  titleEmoji: {
    fontSize: 16,
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#dbe4f5',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonDisabled: {
    opacity: 0.7,
  },
  track: {
    gap: CARD_GAP,
    paddingRight: 4,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e8eef7',
    backgroundColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardImage: {
    width: '100%',
    height: IMAGE_HEIGHT,
    backgroundColor: '#eef2f8',
  },
  cardEmojiWrap: {
    width: '100%',
    height: IMAGE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f0fe',
  },
  cardEmoji: {
    fontSize: 34,
  },
  cardBody: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 3,
  },
  cardTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: '#1a2a44',
  },
  cardSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
    color: '#607087',
  },
  cardTip: {
    fontSize: 11,
    lineHeight: 16,
    color: '#607087',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cbd5e1',
  },
  dotActive: {
    backgroundColor: '#386EFF',
  },
});
