import { ChevronLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { profileHeaderButtonStyle } from '@/features/profile/constants/profileLayout';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

type ProfileDetailHeaderProps = {
  title: string;
  onPressBack?: () => void;
};

export function ProfileDetailHeader({
  title,
  onPressBack,
}: ProfileDetailHeaderProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onPressBack}
        style={({ pressed }) => [
          styles.iconButton,
          pressed && styles.iconButtonPressed,
        ]}
      >
        <ChevronLeft color="#3D465C" size={20} strokeWidth={2.2} />
      </Pressable>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.iconButtonSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  iconButton: {
    ...profileHeaderButtonStyle,
  },
  iconButtonPressed: {
    opacity: 0.85,
  },
  iconButtonSpacer: {
    width: 36,
    height: 36,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    lineHeight: 24,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
    paddingHorizontal: 8,
  },
});
