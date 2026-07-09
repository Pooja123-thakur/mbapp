import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  resolveSlotsHorizontalPadding,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';
import type { AppointmentSlotsTab } from '@/features/slots/types/appointmentSlots';

export type SegmentedTabOption = {
  id: AppointmentSlotsTab;
  label: string;
  count: number;
};

type AppointmentSlotsSegmentedTabsProps = {
  tabs: SegmentedTabOption[];
  activeTab: AppointmentSlotsTab;
  onTabPress: (tab: AppointmentSlotsTab, index: number) => void;
};

export function AppointmentSlotsSegmentedTabs({
  tabs,
  activeTab,
  onTabPress,
}: AppointmentSlotsSegmentedTabsProps) {
  const { width } = useWindowDimensions();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);

  return (
    <View
      style={[
        styles.container,
        {
          marginHorizontal: horizontalPadding,
          marginBottom: scaleSlotsSize(width, 10),
          padding: scaleSlotsSize(width, 4),
          borderRadius: scaleSlotsSize(width, 10),
          gap: scaleSlotsSize(width, 4),
        },
      ]}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;

        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onTabPress(tab.id, index)}
            style={[
              styles.tab,
              {
                gap: scaleSlotsSize(width, 6),
                paddingVertical: scaleSlotsSize(width, 10),
                paddingHorizontal: scaleSlotsSize(width, 8),
                borderRadius: scaleSlotsSize(width, 10),
              },
              isActive && styles.tabActive,
            ]}
          >
            <Text
              style={[
                styles.tabLabel,
                { fontSize: scaleSlotsSize(width, 12) },
                isActive && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
            <View
              style={[
                styles.badge,
                {
                  minWidth: scaleSlotsSize(width, 20),
                  height: scaleSlotsSize(width, 20),
                  paddingHorizontal: scaleSlotsSize(width, 6),
                },
                isActive && styles.badgeActive,
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { fontSize: scaleSlotsSize(width, 11) },
                  isActive && styles.badgeTextActive,
                ]}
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
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: '#fff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  tabLabel: {
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  tabLabelActive: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
  badge: {
    borderRadius: 20,
    backgroundColor: '#FBFBFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActive: {
    backgroundColor: '#EEF2FF',
  },
  badgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#737780',
  },
  badgeTextActive: {
    color: '#386EFF',
  },
});
