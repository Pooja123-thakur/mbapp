import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import {
  userProfileQueryKey,
  useUserProfile,
} from '@/auth/hooks/useUserProfile';
import { toast } from '@/components/ui/toast';
import { ProfileApplicationsSection } from '@/features/profile/components/profile-applications-section';
import { ProfileGuestPrompt } from '@/features/profile/components/profile-guest-prompt';
import { ProfileScreenHeader } from '@/features/profile/components/profile-screen-header';
import { ProfileScreenSkeleton } from '@/features/profile/components/profile-screen-skeleton';
import { ProfileSettingsSection } from '@/features/profile/components/profile-settings-section';
import { ProfileUserHeroState } from '@/features/profile/components/profile-user-hero';
import {
  PROFILE_APPLICATIONS,
  PROFILE_MENU_SECTIONS,
  PROFILE_SCREEN_BACKGROUND,
} from '@/features/profile/constants/profileData';
import { PROFILE_MENU_ROUTES } from '@/features/profile/constants/profileNavigation';
import { useProfilePreferencesStore } from '@/features/profile/store/profilePreferencesStore';

export function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { signOut, isSignedIn, hydrated } = useAuthSession();
  const {
    data: profile,
    isLoading: isProfileLoading,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useUserProfile();
  const notificationsEnabled = useProfilePreferencesStore(
    (s) => s.notificationsEnabled,
  );
  const setNotificationsEnabled = useProfilePreferencesStore(
    (s) => s.setNotificationsEnabled,
  );

  const handleBack = () => {
    router.navigate('/(tabs)/dashboard');
  };

  const handleLogout = async () => {
    await signOut();
    queryClient.removeQueries({ queryKey: userProfileQueryKey });
    toast.success('Logged out successfully.');
    router.replace('/');
  };

  const handleMenuPress = (itemId: string) => {
    const route =
      PROFILE_MENU_ROUTES[itemId as keyof typeof PROFILE_MENU_ROUTES];
    if (route) {
      router.push(route);
      return;
    }

    toast.info(`${itemId.replace(/-/g, ' ')} coming soon.`);
  };

  const showSignedInContent = hydrated && isSignedIn;
  const showGuestContent = hydrated && !isSignedIn;
  const showProfileSkeleton =
    !hydrated || (showSignedInContent && isProfileLoading && !profile);

  return (
    <View style={[styles.root, { backgroundColor: PROFILE_SCREEN_BACKGROUND }]}>
      <View
        pointerEvents="none"
        style={[styles.notchCover, { height: insets.top }]}
      />

      <ScrollView
        bounces
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 24,
            flexGrow: showGuestContent ? 1 : undefined,
          },
        ]}
      >
        {showProfileSkeleton ? (
          <ProfileScreenSkeleton showLogout={hydrated && isSignedIn} />
        ) : (
          <>
            <ProfileScreenHeader
              onPressBack={handleBack}
              onPressLogout={handleLogout}
              showLogout={showSignedInContent}
            />

            {showSignedInContent ? (
              <>
                <ProfileUserHeroState
                  email={profile?.email}
                  fullName={profile?.fullName}
                  isError={isProfileError}
                  isLoading={false}
                  phoneNumber={profile?.phoneNumber}
                  onRetry={() => void refetchProfile()}
                />

                <ProfileApplicationsSection
                  applications={PROFILE_APPLICATIONS}
                  onPressApplicationCta={() =>
                    router.push('/docs/application-details')
                  }
                />

                {PROFILE_MENU_SECTIONS.map((section) => (
                  <ProfileSettingsSection
                    key={section.id}
                    section={section}
                    onPressItem={handleMenuPress}
                    notificationsEnabled={notificationsEnabled}
                    onToggleNotifications={setNotificationsEnabled}
                  />
                ))}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => void handleLogout()}
                  style={styles.logoutButton}
                >
                  <Text style={styles.logoutText}>Logout</Text>
                </Pressable>
              </>
            ) : (
              <ProfileGuestPrompt />
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  notchCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: PROFILE_SCREEN_BACKGROUND,
    zIndex: 2,
  },
  content: {
    paddingHorizontal: 20,
  },
  logoutButton: {
    marginTop: 4,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: '#FFE5E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E74C3C',
  },
});
