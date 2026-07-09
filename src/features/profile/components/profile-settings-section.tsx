import { StyleSheet, Text, View } from 'react-native';

import { ProfileNotificationToggleRow } from '@/features/profile/components/profile-notification-toggle-row';
import { ProfileSettingsRow } from '@/features/profile/components/profile-settings-row';
import type { ProfileMenuSection } from '@/features/profile/constants/profileData';

type ProfileSettingsSectionProps = {
  section: ProfileMenuSection;
  onPressItem?: (itemId: string) => void;
  notificationsEnabled?: boolean;
  onToggleNotifications?: (enabled: boolean) => void;
};

export function ProfileSettingsSection({
  section,
  onPressItem,
  notificationsEnabled = false,
  onToggleNotifications,
}: ProfileSettingsSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.card}>
        {section.items.map((item, index) => {
          const isLast = index === section.items.length - 1;

          if (item.kind === 'toggle') {
            return (
              <ProfileNotificationToggleRow
                key={item.id}
                item={item}
                isLast={isLast}
                value={notificationsEnabled}
                onValueChange={(enabled) => onToggleNotifications?.(enabled)}
              />
            );
          }

          return (
            <ProfileSettingsRow
              key={item.id}
              isLast={isLast}
              item={item}
              onPress={() => onPressItem?.(item.id)}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 10,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
});
