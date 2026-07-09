import { useRouter } from 'expo-router';
import { Alert, StyleSheet } from 'react-native';

import { toast } from '@/components/ui/toast';
import { ProfileDetailScreenLayout } from '@/features/profile/components/profile-detail-screen-layout';
import {
  PROFILE_LIST_CARD_BORDER,
  ProfileListCard,
} from '@/features/profile/components/profile-list-card';
import { ProfileMenuListRow } from '@/features/profile/components/profile-menu-list-row';
import { ProfileSectionHeader } from '@/features/profile/components/profile-section-header';
import {
  PRIVACY_ITEMS,
  SECURITY_ITEMS,
} from '@/features/profile/constants/securityData';

export function SecurityPrivacyScreen() {
  const router = useRouter();

  const handleItemPress = (itemId: string) => {
    if (itemId === 'delete-account') {
      Alert.alert(
        'Delete my account',
        'This will permanently remove your data. Are you sure you want to continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => toast.info('Delete account — placeholder action.'),
          },
        ],
      );
      return;
    }

    if (itemId === 'change-password') {
      toast.info('Change password — coming soon.');
      return;
    }

    toast.info('Privacy policy — coming soon.');
  };

  return (
    <ProfileDetailScreenLayout
      title="Security & Privacy"
      onPressBack={() => router.back()}
    >
      <ProfileListCard flatBordered>
        {SECURITY_ITEMS.map((item, index) => (
          <ProfileMenuListRow
            key={item.id}
            title={item.title}
            subtitle={item.subtitle}
            icon={item.icon}
            iconBackgroundColor={item.iconBackgroundColor}
            iconColor={item.iconColor}
            iconRadius={14}
            chevronColor="#111111"
            dividerColor={PROFILE_LIST_CARD_BORDER}
            isLast={index === SECURITY_ITEMS.length - 1}
            onPress={() => handleItemPress(item.id)}
          />
        ))}
      </ProfileListCard>

      <ProfileSectionHeader
        title="Data and Privacy"
        style={styles.sectionHeader}
      />
      <ProfileListCard flatBordered>
        {PRIVACY_ITEMS.map((item, index) => (
          <ProfileMenuListRow
            key={item.id}
            title={item.title}
            subtitle={item.subtitle}
            icon={item.icon}
            iconBackgroundColor={item.iconBackgroundColor}
            iconColor={item.iconColor}
            iconRadius={14}
            chevronColor="#111111"
            dividerColor={PROFILE_LIST_CARD_BORDER}
            isLast={index === PRIVACY_ITEMS.length - 1}
            onPress={() => handleItemPress(item.id)}
          />
        ))}
      </ProfileListCard>
    </ProfileDetailScreenLayout>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    marginTop: 22,
  },
});
