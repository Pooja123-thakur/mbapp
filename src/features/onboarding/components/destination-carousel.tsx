import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { DestinationCarouselCard } from '@/features/onboarding/components/destination-carousel-card';
import { ONBOARDING_LAYOUT } from '@/features/onboarding/constants/layout';
import type { VisaDestinationOptionWithImage } from '@/features/onboarding/types/visaDestination';

const CARD_SPACING = 8;
const INACTIVE_SCALE = 0.91;
const INACTIVE_OPACITY = 0.9;
const ACTIVE_DOT_WIDTH = 28;
const DOT_HEIGHT = 10;
const INACTIVE_DOT_SIZE = 10;
const MAX_PAGINATION_DOTS = 5;
const { cardWidthRatio, aspectRatio } = ONBOARDING_LAYOUT.destinationCarousel;

type LoopCarouselItem = VisaDestinationOptionWithImage & {
  loopKey: string;
};

type DestinationCarouselProps = {
  destinations: VisaDestinationOptionWithImage[];
  focusedIndex: number;
  selectedDestinationId: string | null;
  onFocusedIndexChange: (index: number) => void;
  onCenterCardSelect: (destination: VisaDestinationOptionWithImage) => void;
};

type CarouselItemProps = {
  destination: VisaDestinationOptionWithImage;
  index: number;
  scrollX: SharedValue<number>;
  itemSize: number;
  cardWidth: number;
  cardHeight: number;
  selected: boolean;
  onPress: () => void;
};

function getDefaultRealIndex(count: number): number {
  if (count <= 0) {
    return 0;
  }

  return Math.floor(count / 2);
}

function getLoopIndex(realIndex: number, count: number): number {
  if (count <= 1) {
    return 0;
  }

  return count + realIndex;
}

function toRealIndex(loopIndex: number, count: number): number {
  if (count <= 0) {
    return 0;
  }

  return ((loopIndex % count) + count) % count;
}

function getVisiblePaginationIndices(
  total: number,
  activeIndex: number,
): number[] {
  if (total <= MAX_PAGINATION_DOTS) {
    return Array.from({ length: total }, (_, index) => index);
  }

  const halfWindow = Math.floor(MAX_PAGINATION_DOTS / 2);
  let start = activeIndex - halfWindow;
  start = Math.max(0, Math.min(start, total - MAX_PAGINATION_DOTS));

  return Array.from(
    { length: MAX_PAGINATION_DOTS },
    (_, index) => start + index,
  );
}

function CarouselItem({
  destination,
  index,
  scrollX,
  itemSize,
  cardWidth,
  cardHeight,
  selected,
  onPress,
}: CarouselItemProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * itemSize,
      index * itemSize,
      (index + 1) * itemSize,
    ];

    const scale = interpolate(
      scrollX.value,
      inputRange,
      [INACTIVE_SCALE, 1, INACTIVE_SCALE],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [INACTIVE_OPACITY, 1, INACTIVE_OPACITY],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [8, 0, 8],
      Extrapolation.CLAMP,
    );
    const edgePull = (1 - INACTIVE_SCALE) * cardWidth * 0.45;
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [edgePull, 0, -edgePull],
      Extrapolation.CLAMP,
    );

    return {
      width: cardWidth,
      opacity,
      transform: [{ translateX }, { scale }, { translateY }],
    };
  });

  return (
    <Animated.View style={[styles.cardSlot, animatedStyle]}>
      <DestinationCarouselCard
        destination={destination}
        selected={selected}
        height={cardHeight}
        onPress={onPress}
      />
    </Animated.View>
  );
}

function CarouselPagination({
  total,
  activeIndex,
  onSelect,
}: {
  total: number;
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const visibleIndices = useMemo(
    () => getVisiblePaginationIndices(total, activeIndex),
    [total, activeIndex],
  );

  if (total <= 1) {
    return null;
  }

  return (
    <View style={styles.paginationRow}>
      {visibleIndices.map((destinationIndex) => {
        const isActive = destinationIndex === activeIndex;

        return (
          <Pressable
            key={destinationIndex}
            accessibilityRole="button"
            accessibilityLabel={`Go to destination ${destinationIndex + 1}`}
            onPress={() => onSelect(destinationIndex)}
            style={[
              styles.dot,
              isActive ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        );
      })}
    </View>
  );
}

export function DestinationCarousel({
  destinations,
  focusedIndex,
  selectedDestinationId,
  onFocusedIndexChange,
  onCenterCardSelect,
}: DestinationCarouselProps) {
  const { width: screenWidth } = useWindowDimensions();
  const listRef = useRef<Animated.FlatList<LoopCarouselItem>>(null);
  const count = destinations.length;
  const canLoop = count > 1;

  const cardWidth = useMemo(() => screenWidth * cardWidthRatio, [screenWidth]);
  const cardHeight = useMemo(() => cardWidth / aspectRatio, [cardWidth]);
  const itemSize = cardWidth + CARD_SPACING;
  const sideInset = (screenWidth - cardWidth) / 2;

  const initialLoopIndex = useMemo(() => {
    if (count === 0) {
      return 0;
    }

    return getLoopIndex(getDefaultRealIndex(count), count);
  }, [count]);

  const initialScrollOffset = initialLoopIndex * itemSize;
  const scrollX = useSharedValue(initialScrollOffset);
  const loopIndexRef = useRef(initialLoopIndex);
  const [centerLoopIndex, setCenterLoopIndex] = useState(initialLoopIndex);

  const loopData = useMemo<LoopCarouselItem[]>(() => {
    if (!canLoop) {
      return destinations.map((destination, index) => ({
        ...destination,
        loopKey: `${destination.id}-${index}`,
      }));
    }

    return Array.from({ length: 3 }, (_, block) =>
      destinations.map((destination, index) => ({
        ...destination,
        loopKey: `${destination.id}-${block}-${index}`,
      })),
    ).flat();
  }, [canLoop, destinations]);

  const scrollToLoopIndex = useCallback(
    (loopIndex: number, animated = true) => {
      listRef.current?.scrollToOffset({
        offset: loopIndex * itemSize,
        animated,
      });
      loopIndexRef.current = loopIndex;
      setCenterLoopIndex(loopIndex);
      scrollX.value = loopIndex * itemSize;
    },
    [itemSize, scrollX],
  );

  const scrollToRealIndex = useCallback(
    (realIndex: number, animated = true) => {
      if (count === 0) {
        return;
      }

      const nextRealIndex = Math.max(0, Math.min(realIndex, count - 1));
      const loopIndex = getLoopIndex(nextRealIndex, count);
      scrollToLoopIndex(loopIndex, animated);
      onFocusedIndexChange(nextRealIndex);
    },
    [count, onFocusedIndexChange, scrollToLoopIndex],
  );

  const normalizeLoopPosition = useCallback(
    (rawIndex: number) => {
      if (!canLoop) {
        loopIndexRef.current = 0;
        setCenterLoopIndex(0);
        onFocusedIndexChange(0);
        return;
      }

      const realIndex = toRealIndex(rawIndex, count);
      loopIndexRef.current = rawIndex;
      setCenterLoopIndex(rawIndex);
      onFocusedIndexChange(realIndex);

      if (rawIndex < count) {
        scrollToLoopIndex(rawIndex + count, false);
        return;
      }

      if (rawIndex >= count * 2) {
        scrollToLoopIndex(rawIndex - count, false);
      }
    },
    [canLoop, count, onFocusedIndexChange, scrollToLoopIndex],
  );

  useLayoutEffect(() => {
    if (count === 0) {
      return;
    }

    const offset = initialLoopIndex * itemSize;
    scrollX.value = offset;
    loopIndexRef.current = initialLoopIndex;
    setCenterLoopIndex(initialLoopIndex);
    onFocusedIndexChange(getDefaultRealIndex(count));

    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({ offset, animated: false });
      scrollX.value = offset;
    });
  }, [
    count,
    destinations,
    initialLoopIndex,
    itemSize,
    onFocusedIndexChange,
    scrollX,
  ]);

  const getItemLayout = useCallback(
    (_: ArrayLike<LoopCarouselItem> | null | undefined, index: number) => ({
      length: itemSize,
      offset: itemSize * index,
      index,
    }),
    [itemSize],
  );

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleScrollEnd = useCallback(
    (offsetX: number) => {
      const rawIndex = Math.round(offsetX / itemSize);
      normalizeLoopPosition(rawIndex);
    },
    [itemSize, normalizeLoopPosition],
  );

  if (count === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={listRef}
        horizontal
        data={loopData}
        keyExtractor={(item) => item.loopKey}
        initialScrollIndex={initialLoopIndex}
        getItemLayout={getItemLayout}
        showsHorizontalScrollIndicator={false}
        decelerationRate={0.985}
        snapToInterval={itemSize}
        snapToAlignment="start"
        disableIntervalMomentum
        bounces={false}
        style={styles.list}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingLeft: sideInset,
          paddingRight: sideInset,
          alignItems: 'center',
        }}
        onMomentumScrollEnd={(event) => {
          handleScrollEnd(event.nativeEvent.contentOffset.x);
        }}
        onScrollEndDrag={(event) => {
          handleScrollEnd(event.nativeEvent.contentOffset.x);
        }}
        renderItem={({ item, index }) => (
          <View style={{ width: cardWidth, marginRight: CARD_SPACING }}>
            <CarouselItem
              destination={item}
              index={index}
              scrollX={scrollX}
              itemSize={itemSize}
              cardWidth={cardWidth}
              cardHeight={cardHeight}
              selected={item.id === selectedDestinationId}
              onPress={() => {
                if (index === centerLoopIndex) {
                  onCenterCardSelect(item);
                  return;
                }

                scrollToLoopIndex(index, true);
                normalizeLoopPosition(index);
              }}
            />
          </View>
        )}
      />

      <CarouselPagination
        total={count}
        activeIndex={Math.min(focusedIndex, count - 1)}
        onSelect={(realIndex) => scrollToRealIndex(realIndex)}
      />

      <View style={{ height: (cardHeight * (1 - INACTIVE_SCALE)) / 2 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'visible',
  },
  list: {
    overflow: 'visible',
  },
  cardSlot: {
    overflow: 'visible',
  },
  paginationRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    height: DOT_HEIGHT,
    borderRadius: DOT_HEIGHT / 2,
  },
  activeDot: {
    width: ACTIVE_DOT_WIDTH,
    backgroundColor: '#386EFF',
  },
  inactiveDot: {
    width: INACTIVE_DOT_SIZE,
    backgroundColor: '#D8E4FF',
  },
});
