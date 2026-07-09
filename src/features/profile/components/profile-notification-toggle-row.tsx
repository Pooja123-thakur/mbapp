import { StyleSheet, Switch, Text, View } from 'react-native';

import type { ProfileMenuItem } from '@/features/profile/constants/profileData';

type ProfileNotificationToggleRowProps = {
  item: ProfileMenuItem;
  isLast?: boolean;
  value: boolean;
  onValueChange: (enabled: boolean) => void;
};

export function ProfileNotificationToggleRow({
  item,
  isLast = false,
  value,
  onValueChange,
}: ProfileNotificationToggleRowProps) {
  const Icon = item.icon;

  return (
    <View style={[styles.row, !isLast && styles.rowDivider]}>
      <View
        style={[styles.iconWrap, { backgroundColor: item.iconBackgroundColor }]}
      >
        <Icon color="#fff" size={18} strokeWidth={2.2} />
      </View>

      <View style={styles.copy}>
        <Text style={styles.title}>{item.title}</Text>
        {item.subtitle ? (
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        ) : null}
      </View>

      <Switch
        accessibilityRole="switch"
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#E8ECF5', true: '#386EFF' }}
        thumbColor="#FFFFFF"
        ios_backgroundColor="#E8ECF5"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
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
  },
  copy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
    paddingRight: 8,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
});
