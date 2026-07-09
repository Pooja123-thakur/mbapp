import { Tabs, useSegments } from 'expo-router';
import { setStatusBarStyle, StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ExploreTabBar } from '@/features/explore/components/explore-tab-bar';

function useActiveTabStatusBarStyle() {
  const segments = useSegments();
  const activeTab = segments[segments.length - 1] ?? 'dashboard';
  const style = activeTab === 'home' ? 'light' : 'dark';

  useEffect(() => {
    setStatusBarStyle(style, true);
  }, [style]);

  return style;
}

export default function TabsLayout() {
  const statusBarStyle = useActiveTabStatusBarStyle();

  return (
    <>
      <StatusBar style={statusBarStyle} />
      <Tabs
        initialRouteName="home"
        tabBar={(props) => <ExploreTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
        }}
      >
        <Tabs.Screen name="dashboard" options={{ href: null }} />
        <Tabs.Screen name="home" options={{ href: null }} />
        <Tabs.Screen name="slots" options={{ href: null }} />
        <Tabs.Screen name="docs" options={{ href: null }} />
        <Tabs.Screen name="profile" options={{ href: null }} />
      </Tabs>
    </>
  );
}
