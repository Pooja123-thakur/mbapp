import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';
import type { WalletDocumentItem } from '@/features/profile/constants/walletData';

type WalletDocumentRowProps = {
  item: WalletDocumentItem;
  isLast?: boolean;
  onPress?: () => void;
};

export function WalletDocumentRow({
  item,
  isLast = false,
  onPress,
}: WalletDocumentRowProps) {
  const Icon = item.icon;

  return (
    <View style={styles.wrapper}>
      <Pressable accessibilityRole="button" onPress={onPress}>
        {({ pressed }) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <View style={styles.iconWrap}>
              <Icon color="#fff" size={18} strokeWidth={2.2} />
            </View>

            <View style={styles.copy}>
              <Text style={styles.title}>{item.title}</Text>
            </View>

            <View style={styles.chevronWrap}>
              <ChevronRight color="#111111" size={18} strokeWidth={2.2} />
            </View>
          </View>
        )}
      </Pressable>

      {!isLast ? <View style={styles.insetDivider} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#FCFDFF',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 15,
    minHeight: 64,
  },
  insetDivider: {
    height: 1,
    backgroundColor: '#EEF1F6',
    marginLeft: 68,
    marginRight: 16,
  },
  pressed: {
    backgroundColor: '#F8FAFF',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#5A85FF',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginRight: 12,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#3C4357',
  },
  chevronWrap: {
    flexShrink: 0,
    alignSelf: 'center',
  },
});
