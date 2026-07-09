import { useWindowDimensions } from 'react-native';

import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

export const PROFILE_DETAIL_HORIZONTAL_PADDING = 20;

export function useProfileDetailMetrics() {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  return {
    width,
    isCompact,
    horizontalPadding: PROFILE_DETAIL_HORIZONTAL_PADDING,
    cardRadius: isCompact ? 14 : 16,
    pillRadius: 999,
    actionButtonHeight: isCompact ? 46 : 50,
    sectionGap: isCompact ? 18 : 22,
  };
}

export const profileCardShadow = {
  shadowColor: '#0f172a',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.05,
  shadowRadius: 10,
  elevation: 2,
} as const;

export const profileHeaderButtonStyle = {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: '#EEF0F4',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

export const profilePrimaryGradient = [
  PROFILE_COLORS.gradientStart,
  PROFILE_COLORS.gradientEnd,
] as const;
