import { StyleSheet, Text, View } from 'react-native';

import type { PaymentStatus } from '@/features/profile/constants/paymentData';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

type ProfileStatusBadgeProps = {
  status: PaymentStatus;
};

export function ProfileStatusBadge({ status }: ProfileStatusBadgeProps) {
  const isPaid = status === 'paid';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isPaid
            ? PROFILE_COLORS.paidBg
            : PROFILE_COLORS.pendingBg,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: isPaid
              ? PROFILE_COLORS.paidText
              : PROFILE_COLORS.pendingText,
          },
        ]}
      >
        {isPaid ? 'Paid' : 'Pending'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    minWidth: 54,
    alignItems: 'center',
  },
  label: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
  },
});
