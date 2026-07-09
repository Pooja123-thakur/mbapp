import { useCallback, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { ProfileApplicationCard } from '@/features/profile/components/profile-application-card';
import type { ProfileApplication } from '@/features/profile/constants/profileData';

type ProfileApplicationsSectionProps = {
  applications: ProfileApplication[];
  onPressApplicationCta?: (application: ProfileApplication) => void;
};

export function ProfileApplicationsSection({
  applications,
  onPressApplicationCta,
}: ProfileApplicationsSectionProps) {
  const { width: screenWidth } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const horizontalPadding = 20;
  const cardGap = 12;
  const cardWidth = screenWidth - horizontalPadding * 2;

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const nextIndex = Math.round(offsetX / (cardWidth + cardGap));
      setActiveIndex(
        Math.min(Math.max(nextIndex, 0), Math.max(applications.length - 1, 0)),
      );
    },
    [applications.length, cardGap, cardWidth],
  );

  if (applications.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>My Applications</Text>

      <ScrollView
        ref={scrollRef}
        horizontal
        decelerationRate="fast"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + cardGap}
        contentContainerStyle={styles.track}
      >
        {applications.map((application) => (
          <View
            key={application.id}
            style={[styles.cardSlot, { width: cardWidth }]}
          >
            <ProfileApplicationCard
              application={application}
              onPressCta={() => onPressApplicationCta?.(application)}
            />
          </View>
        ))}
      </ScrollView>

      {applications.length > 1 ? (
        <View style={styles.dots}>
          {applications.map((application, index) => (
            <View
              key={application.id}
              style={[
                styles.dot,
                activeIndex === index ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      ) : (
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={[styles.dot, styles.dotInactive]} />
          <View style={[styles.dot, styles.dotInactive]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  track: {
    gap: 12,
    paddingRight: 4,
  },
  cardSlot: {
    flexShrink: 0,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 22,
    backgroundColor: '#386EFF',
  },
  dotInactive: {
    width: 8,
    backgroundColor: '#C9D8FF',
  },
});
