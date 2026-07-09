import { useRouter } from 'expo-router';
import { Eye, Upload } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { ProfileDetailScreenLayout } from '@/features/profile/components/profile-detail-screen-layout';
import { ProfileListCard } from '@/features/profile/components/profile-list-card';
import { ProfileSectionHeader } from '@/features/profile/components/profile-section-header';
import { WalletDocumentRow } from '@/features/profile/components/wallet-document-row';
import { WalletPassportCard } from '@/features/profile/components/wallet-passport-card';
import { useProfileDetailMetrics } from '@/features/profile/constants/profileLayout';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';
import {
  WALLET_DOCUMENTS,
  WALLET_SUMMARY,
} from '@/features/profile/constants/walletData';

export function WalletScreen() {
  const router = useRouter();
  const { actionButtonHeight, sectionGap } = useProfileDetailMetrics();

  return (
    <ProfileDetailScreenLayout
      title="My Wallet"
      onPressBack={() => router.back()}
    >
      <WalletPassportCard summary={WALLET_SUMMARY} />

      <View style={styles.actionsRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => toast.info('Label — placeholder action.')}
          style={styles.actionButton}
        >
          {({ pressed }) => (
            <View
              style={[
                styles.secondaryButton,
                { minHeight: actionButtonHeight },
                pressed && styles.pressed,
              ]}
            >
              <Eye color={PROFILE_COLORS.primary} size={17} strokeWidth={2.2} />
              <Text style={styles.secondaryButtonText}>Label</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => toast.info('Upload file — placeholder action.')}
          style={styles.actionButton}
        >
          {({ pressed }) => (
            <View
              style={[
                styles.primaryButton,
                { minHeight: actionButtonHeight },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>Upload File</Text>
              <Upload color="#fff" size={17} strokeWidth={2.2} />
            </View>
          )}
        </Pressable>
      </View>

      <ProfileSectionHeader
        title="More Documents"
        style={{ marginTop: sectionGap }}
      />
      <ProfileListCard>
        {WALLET_DOCUMENTS.map((item, index) => (
          <WalletDocumentRow
            key={item.id}
            item={item}
            isLast={index === WALLET_DOCUMENTS.length - 1}
            onPress={() => toast.info(`${item.title} — coming soon.`)}
          />
        ))}
      </ProfileListCard>
    </ProfileDetailScreenLayout>
  );
}

const styles = StyleSheet.create({
  actionsRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  actionButton: {
    flex: 1,
    minWidth: 0,
  },
  secondaryButton: {
    marginRight: 5,
    borderRadius: 999,
    backgroundColor: '#ECEDEE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  secondaryButtonText: {
    marginLeft: 8,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#2F5FD9',
  },
  primaryButton: {
    marginLeft: 5,
    borderRadius: 999,
    backgroundColor: PROFILE_COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  primaryButtonText: {
    marginRight: 8,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  pressed: {
    opacity: 0.88,
  },
});
