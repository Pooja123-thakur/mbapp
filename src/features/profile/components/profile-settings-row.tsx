import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProfileMenuItem } from '@/features/profile/constants/profileData';

type ProfileSettingsRowProps = {
  item: ProfileMenuItem;
  isLast?: boolean;
  onPress?: () => void;
};

export function ProfileSettingsRow({
  item,
  isLast = false,
  onPress,
}: ProfileSettingsRowProps) {
  const Icon = item.icon;

  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <View
          style={[
            styles.row,
            !isLast && styles.rowDivider,
            pressed && styles.pressed,
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: item.iconBackgroundColor },
            ]}
          >
            <Icon color="#fff" size={18} strokeWidth={2.2} />
          </View>

          <View style={styles.copy}>
            <Text style={styles.title}>{item.title}</Text>
            {item.subtitle ? (
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            ) : null}
          </View>

          <View style={styles.chevronWrap}>
            <ChevronRight color="#111111" size={18} strokeWidth={2.2} />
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
    paddingVertical: 14,
  },
  pressed: {
    backgroundColor: '#F8FAFF',
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F6',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    color: '#1a1a2e',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  chevronWrap: {
    flexShrink: 0,
    alignSelf: 'center',
  },
});
