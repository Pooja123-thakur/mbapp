import { type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { profileCardShadow } from '@/features/profile/constants/profileLayout';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

export const PROFILE_LIST_CARD_BORDER = '#ECEDEE';

type ProfileListCardProps = {
  children: ReactNode;
  /** Flat card with border only — no shadow (Security & Privacy style). */
  flatBordered?: boolean;
  style?: ViewStyle;
};

export function ProfileListCard({
  children,
  flatBordered = false,
  style,
}: ProfileListCardProps) {
  return (
    <View style={[styles.card, flatBordered && styles.cardFlatBordered, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    backgroundColor: PROFILE_COLORS.card,
    overflow: 'hidden',
    ...profileCardShadow,
  },
  cardFlatBordered: {
    borderWidth: 1,
    borderColor: PROFILE_LIST_CARD_BORDER,
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
});
