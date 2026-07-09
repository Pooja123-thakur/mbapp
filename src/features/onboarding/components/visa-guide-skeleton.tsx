import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';

const ATTRACTION_CARD_WIDTH = 156;
const ATTRACTION_IMAGE_HEIGHT = 88;

type VisaGuideSkeletonProps = {
  showCountrySwitcher?: boolean;
};

export function VisaGuideHeroSkeleton() {
  return (
    <View style={styles.heroSkeletonContent}>
      <Skeleton variant="inverse" width={148} height={28} borderRadius={999} />
      <Skeleton
        variant="inverse"
        width="78%"
        height={32}
        borderRadius={10}
        style={styles.heroTitle}
      />
      <Skeleton variant="inverse" width="92%" height={16} borderRadius={8} />
      <Skeleton variant="inverse" width="64%" height={16} borderRadius={8} />
    </View>
  );
}

export function VisaGuideBodySkeleton({
  showCountrySwitcher = false,
}: VisaGuideSkeletonProps) {
  return (
    <>
      {showCountrySwitcher ? (
        <View style={styles.countrySwitcher}>
          <Skeleton width={108} height={42} borderRadius={14} />
          <Skeleton width={96} height={42} borderRadius={14} />
          <Skeleton width={88} height={42} borderRadius={14} />
        </View>
      ) : null}

      <View style={styles.statsRow}>
        {Array.from({ length: 3 }, (_, index) => (
          <View key={index} style={styles.statItem}>
            <Skeleton width={34} height={34} borderRadius={17} />
            <Skeleton
              width={56}
              height={10}
              borderRadius={6}
              style={styles.statLabel}
            />
            <Skeleton
              width={72}
              height={14}
              borderRadius={6}
              style={styles.statValue}
            />
          </View>
        ))}
      </View>

      <View style={styles.tabRow}>
        <Skeleton height={40} borderRadius={10} style={styles.tabSkeleton} />
        <Skeleton height={40} borderRadius={10} style={styles.tabSkeleton} />
      </View>

      <Skeleton
        width={180}
        height={22}
        borderRadius={8}
        style={styles.sectionTitle}
      />
      <Skeleton width="100%" height={14} borderRadius={8} style={styles.line} />
      <Skeleton width="96%" height={14} borderRadius={8} style={styles.line} />
      <Skeleton width="88%" height={14} borderRadius={8} style={styles.line} />
      <Skeleton width="72%" height={14} borderRadius={8} style={styles.line} />

      <View style={styles.attractionsSection}>
        <View style={styles.attractionsHeader}>
          <Skeleton width="68%" height={20} borderRadius={8} />
          <View style={styles.attractionsNav}>
            <Skeleton width={32} height={32} borderRadius={16} />
            <Skeleton width={32} height={32} borderRadius={16} />
          </View>
        </View>

        <View style={styles.attractionsTrack}>
          {Array.from({ length: 2 }, (_, index) => (
            <View key={index} style={styles.attractionCard}>
              <Skeleton
                width={ATTRACTION_CARD_WIDTH}
                height={ATTRACTION_IMAGE_HEIGHT}
                borderRadius={0}
              />
              <View style={styles.attractionBody}>
                <Skeleton width="82%" height={14} borderRadius={6} />
                <Skeleton
                  width="58%"
                  height={11}
                  borderRadius={6}
                  style={styles.lineTight}
                />
                <Skeleton
                  width="100%"
                  height={11}
                  borderRadius={6}
                  style={styles.lineTight}
                />
                <Skeleton
                  width="92%"
                  height={11}
                  borderRadius={6}
                  style={styles.lineTight}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      <Skeleton
        width={140}
        height={22}
        borderRadius={8}
        style={styles.sectionTitle}
      />
      <View style={styles.snapshotGrid}>
        {Array.from({ length: 4 }, (_, index) => (
          <View key={index} style={styles.snapshotCard}>
            <Skeleton width={18} height={18} borderRadius={9} />
            <Skeleton
              width="70%"
              height={12}
              borderRadius={6}
              style={styles.lineTight}
            />
            <Skeleton
              width="55%"
              height={16}
              borderRadius={6}
              style={styles.lineTight}
            />
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  heroSkeletonContent: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 10,
    paddingBottom: 4,
  },
  heroTitle: {
    marginTop: 2,
  },
  countrySwitcher: {
    flexDirection: 'row',
    gap: 10,
    paddingBottom: 18,
  },
  statsRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 8,
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    marginTop: 2,
  },
  statValue: {
    marginTop: 0,
  },
  tabRow: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#f3f6fb',
    padding: 4,
  },
  tabSkeleton: {
    flex: 1,
  },
  sectionTitle: {
    marginTop: 22,
  },
  line: {
    marginTop: 10,
  },
  lineTight: {
    marginTop: 6,
  },
  attractionsSection: {
    marginTop: 20,
  },
  attractionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  attractionsNav: {
    flexDirection: 'row',
    gap: 8,
  },
  attractionsTrack: {
    flexDirection: 'row',
    gap: 10,
  },
  attractionCard: {
    width: ATTRACTION_CARD_WIDTH,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  attractionBody: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
  },
  snapshotGrid: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  snapshotCard: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 14,
    backgroundColor: '#fff',
    padding: 14,
    gap: 6,
  },
});
