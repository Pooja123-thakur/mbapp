import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { PROFILE_SCREEN_BACKGROUND } from '@/features/profile/constants/profileData';

type ProfileScreenSkeletonProps = {
  showLogout?: boolean;
};

function MenuRowSkeleton() {
  return (
    <View style={styles.menuRow}>
      <Skeleton width={40} height={40} borderRadius={12} />
      <View style={styles.menuRowText}>
        <Skeleton width="62%" height={14} borderRadius={7} />
        <Skeleton
          width="44%"
          height={12}
          borderRadius={6}
          style={styles.menuSubline}
        />
      </View>
      <Skeleton width={18} height={18} borderRadius={9} />
    </View>
  );
}

export function ProfileScreenSkeleton({
  showLogout = false,
}: ProfileScreenSkeletonProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Skeleton width={40} height={40} borderRadius={20} />
        <Skeleton width={88} height={22} borderRadius={8} />
        {showLogout ? (
          <Skeleton width={40} height={40} borderRadius={20} />
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <View style={styles.hero}>
        <Skeleton width={104} height={104} borderRadius={52} />
        <Skeleton
          width={180}
          height={28}
          borderRadius={8}
          style={styles.heroLine}
        />
        <Skeleton
          width={210}
          height={16}
          borderRadius={8}
          style={styles.heroLine}
        />
      </View>

      <Skeleton
        width={140}
        height={18}
        borderRadius={8}
        style={styles.sectionTitle}
      />
      <Skeleton
        width="100%"
        height={148}
        borderRadius={16}
        style={styles.applicationCard}
      />
      <View style={styles.dots}>
        <Skeleton width={8} height={8} borderRadius={4} />
        <Skeleton width={8} height={8} borderRadius={4} />
        <Skeleton width={8} height={8} borderRadius={4} />
      </View>

      <Skeleton
        width={96}
        height={14}
        borderRadius={7}
        style={styles.sectionTitle}
      />
      <View style={styles.menuCard}>
        <MenuRowSkeleton />
        <View style={styles.divider} />
        <MenuRowSkeleton />
        <View style={styles.divider} />
        <MenuRowSkeleton />
      </View>

      <Skeleton
        width={120}
        height={14}
        borderRadius={7}
        style={styles.sectionTitle}
      />
      <View style={styles.menuCard}>
        <MenuRowSkeleton />
        <View style={styles.divider} />
        <MenuRowSkeleton />
      </View>

      {showLogout ? (
        <Skeleton
          width="100%"
          height={52}
          borderRadius={14}
          style={styles.logout}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 24,
  },
  heroLine: {
    marginTop: 10,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  applicationCard: {
    marginBottom: 12,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  menuCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECEDEE',
    backgroundColor: PROFILE_SCREEN_BACKGROUND,
    marginBottom: 20,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  menuRowText: {
    flex: 1,
    gap: 6,
  },
  menuSubline: {
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#ECEDEE',
    marginLeft: 66,
  },
  logout: {
    marginTop: 4,
  },
});
