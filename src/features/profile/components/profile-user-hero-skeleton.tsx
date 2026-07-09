import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';

export function ProfileUserHeroSkeleton() {
  return (
    <View style={styles.container}>
      <Skeleton width={104} height={104} borderRadius={52} />
      <Skeleton width={88} height={14} borderRadius={7} style={styles.line} />
      <Skeleton width={180} height={28} borderRadius={8} style={styles.line} />
      <Skeleton width={210} height={16} borderRadius={8} style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 24,
  },
  line: {
    marginTop: 10,
  },
});
