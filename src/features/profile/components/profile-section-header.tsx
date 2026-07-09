import { StyleSheet, Text, type TextStyle, View } from 'react-native';

import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

type ProfileSectionHeaderProps = {
  title: string;
  style?: TextStyle;
};

export function ProfileSectionHeader({
  title,
  style,
}: ProfileSectionHeaderProps) {
  return <Text style={[styles.title, style]}>{title}</Text>;
}

const styles = StyleSheet.create({
  title: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
    marginBottom: 10,
  },
});
