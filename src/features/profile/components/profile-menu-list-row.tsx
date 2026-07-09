import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PROFILE_LIST_CARD_BORDER } from '@/features/profile/components/profile-list-card';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

type ProfileMenuListRowProps = {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  iconBackgroundColor?: string;
  iconColor?: string;
  iconRadius?: number;
  chevronColor?: string;
  dividerColor?: string;
  isLast?: boolean;
  onPress?: () => void;
};

export function ProfileMenuListRow({
  title,
  subtitle,
  icon: Icon,
  iconBackgroundColor = PROFILE_COLORS.primaryLight,
  iconColor = PROFILE_COLORS.primary,
  iconRadius = 12,
  chevronColor = '#111111',
  dividerColor = PROFILE_COLORS.divider,
  isLast = false,
  onPress,
}: ProfileMenuListRowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <View
          style={[
            styles.row,
            !isLast && [styles.rowDivider, { borderBottomColor: dividerColor }],
            pressed && styles.rowPressed,
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: iconBackgroundColor,
                borderRadius: iconRadius,
              },
            ]}
          >
            <Icon color={iconColor} size={18} strokeWidth={2.2} />
          </View>

          <View style={styles.copy}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>

          <View style={styles.chevronWrap}>
            <ChevronRight color={chevronColor} size={18} strokeWidth={2.2} />
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 15,
    minHeight: 64,
  },
  rowPressed: {
    backgroundColor: '#F8FAFF',
  },
  rowDivider: {
    borderBottomWidth: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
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
    color: PROFILE_COLORS.ink,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.muted,
  },
  chevronWrap: {
    flexShrink: 0,
    alignSelf: 'center',
  },
});
