import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileDetailHeader } from '@/features/profile/components/profile-detail-header';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

type ProfileDetailScreenLayoutProps = {
  title: string;
  onPressBack?: () => void;
  children: ReactNode;
  contentStyle?: ViewStyle;
  scrollable?: boolean;
};

export function ProfileDetailScreenLayout({
  title,
  onPressBack,
  children,
  contentStyle,
  scrollable = true,
}: ProfileDetailScreenLayoutProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View
        pointerEvents="none"
        style={[styles.notchCover, { height: insets.top }]}
      />

      {scrollable ? (
        <ScrollView
          bounces
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + 8,
              paddingBottom: Math.max(insets.bottom, 16) + 24,
            },
            contentStyle,
          ]}
        >
          <ProfileDetailHeader title={title} onPressBack={onPressBack} />
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.content,
            styles.flex,
            {
              paddingTop: insets.top + 8,
              paddingBottom: Math.max(insets.bottom, 16) + 16,
            },
            contentStyle,
          ]}
        >
          <ProfileDetailHeader title={title} onPressBack={onPressBack} />
          <View style={styles.flex}>{children}</View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PROFILE_COLORS.background,
  },
  notchCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: PROFILE_COLORS.background,
    zIndex: 2,
  },
  content: {
    paddingHorizontal: 20,
  },
  flex: {
    flex: 1,
  },
});
