import { StyleSheet, Text, View } from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import type { RecentPayment } from '@/features/profile/constants/paymentData';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

type RecentPaymentRowProps = {
  payment: RecentPayment;
  isLast?: boolean;
};

export function RecentPaymentRow({
  payment,
  isLast = false,
}: RecentPaymentRowProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <CountryFlag
          alpha2={payment.countryAlpha2}
          size="lg"
          variant="square"
        />

        <View style={styles.copy}>
          <Text style={styles.title} numberOfLines={2}>
            {payment.visaTitle}
          </Text>
          <Text style={styles.date}>{payment.dateLabel}</Text>
        </View>

        <Text style={styles.amount}>${payment.amount}</Text>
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
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 74,
  },
  insetDivider: {
    height: 1,
    backgroundColor: PROFILE_COLORS.divider,
    marginLeft: 68,
    marginRight: 16,
  },
  copy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  date: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.muted,
  },
  amount: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
    minWidth: 52,
    textAlign: 'right',
  },
});
