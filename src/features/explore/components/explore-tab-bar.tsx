import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import {
  DocumentText,
  GlobalSearch,
  Home,
  type IconProps,
  Profile,
  Scan,
} from 'iconsax-react-nativejs';
import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabIconVariant = NonNullable<IconProps['variant']>;

type TabConfig = {
  name: string;
  label: string;
  Icon: ComponentType<IconProps>;
  variant: TabIconVariant;
};

const TABS: TabConfig[] = [
  { name: 'dashboard', label: 'Home', Icon: Home, variant: 'Linear' },
  { name: 'home', label: 'Explore', Icon: GlobalSearch, variant: 'Linear' },
  { name: 'slots', label: 'Slots', Icon: Scan, variant: 'Bold' },
  { name: 'docs', label: 'Docs', Icon: DocumentText, variant: 'Bold' },
  { name: 'profile', label: 'Profile', Icon: Profile, variant: 'Linear' },
];

export function ExploreTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const tab = TABS.find((item) => item.name === route.name);
        const label =
          tab?.label ?? descriptors[route.key]?.options.title ?? route.name;
        const isSlots = route.name === 'slots';
        const iconColor = isFocused ? '#386EFF' : '#8c95ac';
        const TabIcon = tab?.Icon ?? Home;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        if (isSlots) {
          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={styles.slotsTab}
            >
              <View
                style={[
                  styles.slotsButton,
                  isFocused && styles.slotsButtonActive,
                ]}
              >
                <Scan color="#fff" size={22} variant="Bold" />
              </View>
              <Text
                style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
              >
                {label}
              </Text>
            </Pressable>
          );
        }

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            style={styles.tab}
          >
            <TabIcon
              color={iconColor}
              size={22}
              variant={tab?.variant ?? 'Linear'}
            />
            <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e8ecf5',
    backgroundColor: '#fff',
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  slotsTab: {
    flex: 1,
    alignItems: 'center',
    marginTop: -22,
    gap: 4,
  },
  slotsButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#386EFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#386EFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },
  slotsButtonActive: {
    backgroundColor: '#2D5CE6',
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  tabLabelActive: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
});
