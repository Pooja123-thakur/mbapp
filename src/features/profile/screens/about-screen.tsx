import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { ProfileDetailScreenLayout } from '@/features/profile/components/profile-detail-screen-layout';
import {
  PROFILE_LIST_CARD_BORDER,
  ProfileListCard,
} from '@/features/profile/components/profile-list-card';
import { ProfileMenuListRow } from '@/features/profile/components/profile-menu-list-row';
import {
  ABOUT_APP,
  ABOUT_MENU_ITEMS,
} from '@/features/profile/constants/aboutData';
import { AppLogo } from '@/features/profile/constants/profileAssets';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

export function AboutScreen() {
  const router = useRouter();

  const handleMenuPress = (itemId: string) => {
    if (itemId === 'rate') {
      toast.info('Rate the app — placeholder action.');
      return;
    }

    toast.info(`${itemId} — coming soon.`);
  };

  return (
    <ProfileDetailScreenLayout title="About" onPressBack={() => router.back()}>
      <View style={styles.hero}>
        <AppLogo height={59} width={166} style={styles.logo} />
        <Text style={styles.version}>Version {ABOUT_APP.version}</Text>
      </View>

      <ProfileListCard flatBordered>
        {ABOUT_MENU_ITEMS.map((item, index) => (
          <ProfileMenuListRow
            key={item.id}
            title={item.title}
            icon={item.icon}
            iconBackgroundColor={item.iconBackgroundColor}
            iconColor={item.iconColor}
            iconRadius={14}
            chevronColor="#111111"
            dividerColor={PROFILE_LIST_CARD_BORDER}
            isLast={index === ABOUT_MENU_ITEMS.length - 1}
            onPress={() => handleMenuPress(item.id)}
          />
        ))}
      </ProfileListCard>
    </ProfileDetailScreenLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    marginBottom: 28,
    paddingTop: 12,
    gap: 14,
  },
  logo: {
    flexShrink: 0,
  },
  version: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: PROFILE_COLORS.muted,
  },
});
