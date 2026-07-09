import { Download, Radar } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { ProfileStatusBadge } from '@/features/profile/components/profile-status-badge';
import type { PaymentHistoryItem } from '@/features/profile/constants/paymentData';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

type PaymentHistoryRowProps = {
  item: PaymentHistoryItem;
  isLast?: boolean;
  onPressDownload?: (item: PaymentHistoryItem) => void;
};

export function PaymentHistoryRow({
  item,
  isLast = false,
  onPressDownload,
}: PaymentHistoryRowProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.leading}>
          {item.iconKind === 'slot-alert' ? (
            <View style={styles.slotIconWrap}>
              <Radar color="#fff" size={18} strokeWidth={2.2} />
            </View>
          ) : (
            <CountryFlag
              alpha2={item.countryAlpha2}
              size="lg"
              variant="square"
            />
          )}
        </View>

        <View style={styles.copy}>
          <Text style={styles.title} numberOfLines={2}>
            {item.visaTitle}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {item.invoiceNumber} • {item.dateLabel}
          </Text>
        </View>

        <View style={styles.trailing}>
          <Text style={styles.amount}>${item.amount}</Text>
          <ProfileStatusBadge status={item.status} />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Download invoice ${item.invoiceNumber}`}
          onPress={() => onPressDownload?.(item)}
        >
          {({ pressed }) => (
            <View style={[styles.downloadButton, pressed && styles.pressed]}>
              <Download
                color={PROFILE_COLORS.primary}
                size={15}
                strokeWidth={2.4}
              />
            </View>
          )}
        </Pressable>
      </View>

      {!isLast ? <View style={styles.insetDivider} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: PROFILE_COLORS.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 80,
  },
  insetDivider: {
    height: 1,
    backgroundColor: PROFILE_COLORS.divider,
    marginLeft: 66,
    marginRight: 16,
  },
  leading: {
    flexShrink: 0,
  },
  slotIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PROFILE_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    lineHeight: 19,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  meta: {
    fontSize: 11,
    lineHeight: 15,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.muted,
  },
  trailing: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minWidth: 60,
    flexShrink: 0,
  },
  amount: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  downloadButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#E9EEFC',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  pressed: {
    opacity: 0.75,
  },
});
