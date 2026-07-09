import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { HomeGreeting } from '@/features/home/types/homeDashboard';

const PROFILE_IMAGE = require('../../../../assets/home/dashboard-avatar.png');

type HomeDashboardHeaderProps = {
  greeting: HomeGreeting;
  onPressNotifications?: () => void;
};

export function HomeDashboardHeader({
  greeting,
  onPressNotifications,
}: HomeDashboardHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.profileWrap}>
        <Image source={PROFILE_IMAGE} style={styles.avatar} />
        <View style={styles.copy}>
          <Text style={styles.greeting}>
            {greeting.salutation} {greeting.userName}
          </Text>
          <Text style={styles.subtitle}>{greeting.subtitle}</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Notifications"
        onPress={onPressNotifications}
        style={styles.notificationButton}
      >
        <Ionicons name="notifications-outline" size={20} color="#386EFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  profileWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E1E9FF',
  },
  copy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  greeting: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
});
