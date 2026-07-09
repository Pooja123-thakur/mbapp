import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { toast } from '@/components/ui/toast';
import { FaqAccordion } from '@/features/profile/components/faq-accordion';
import { ProfileDetailScreenLayout } from '@/features/profile/components/profile-detail-screen-layout';
import {
  PROFILE_LIST_CARD_BORDER,
  ProfileListCard,
} from '@/features/profile/components/profile-list-card';
import { ProfileMenuListRow } from '@/features/profile/components/profile-menu-list-row';
import { ProfileSectionHeader } from '@/features/profile/components/profile-section-header';
import {
  HELP_CONTACT_ITEMS,
  HELP_FAQ_ITEMS,
} from '@/features/profile/constants/helpData';

export function HelpSupportScreen() {
  const router = useRouter();

  return (
    <ProfileDetailScreenLayout
      title="Help & Support"
      onPressBack={() => router.back()}
    >
      <ProfileSectionHeader title="Contact us" />
      <ProfileListCard flatBordered>
        {HELP_CONTACT_ITEMS.map((item, index) => (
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
            isLast={index === HELP_CONTACT_ITEMS.length - 1}
            onPress={() => toast.info(`${item.title} — placeholder action.`)}
          />
        ))}
      </ProfileListCard>

      <ProfileSectionHeader title="Frequently asked" style={styles.faqHeader} />
      <FaqAccordion
        items={HELP_FAQ_ITEMS}
        flatBordered
        defaultExpandedId="faq-4"
      />
    </ProfileDetailScreenLayout>
  );
}

const styles = StyleSheet.create({
  faqHeader: {
    marginTop: 22,
  },
});
