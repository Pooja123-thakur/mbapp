import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DocumentsTabId } from '@/features/application/constants/documents-step-data';

type DocumentsTabBarProps = {
  activeTab: DocumentsTabId;
  onChange: (tab: DocumentsTabId) => void;
  tabs: readonly {
    id: DocumentsTabId;
    label: string;
    count: number;
  }[];
};

export function DocumentsTabBar({
  activeTab,
  onChange,
  tabs,
}: DocumentsTabBarProps) {
  return (
    <View style={styles.track}>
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
            <Text
              numberOfLines={2}
              style={[styles.tabLabel, isActive && styles.tabLabelActive]}
            >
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
  track: {
    flexDirection: 'row',
    borderRadius: 14,
    backgroundColor: '#F3F3F3',
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  tabActive: {
    backgroundColor: '#fff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  tabLabel: {
    flexShrink: 1,
    fontSize: 10,
    lineHeight: 13,
    textAlign: 'center',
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
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeActive: {
    backgroundColor: '#EEF3FF',
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  badgeTextActive: {
    color: '#386EFF',
  },
});
