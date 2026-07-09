import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { PreparedSubTabId } from '@/features/application/constants/documents-step-data';

type PreparedSubTabBarProps = {
  activeTab: PreparedSubTabId;
  onChange: (tab: PreparedSubTabId) => void;
  tabs: readonly {
    id: PreparedSubTabId;
    label: string;
    count: number;
  }[];
};

export function PreparedSubTabBar({
  activeTab,
  onChange,
  tabs,
}: PreparedSubTabBarProps) {
  return (
    <View style={styles.row}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <Pressable
            key={tab.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(tab.id)}
            style={[styles.tab, isActive && styles.tabActive]}
          >
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            <View style={[styles.badge, isActive && styles.badgeActive]}>
              <Text
                style={[styles.badgeText, isActive && styles.badgeTextActive]}
              >
                {tab.count}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tabActive: {
    borderColor: '#C8D9FF',
    backgroundColor: '#EEF3FF',
  },
  tabLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  tabLabelActive: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#e8ecf5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeActive: {
    backgroundColor: '#386EFF',
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  badgeTextActive: {
    color: '#fff',
  },
});
