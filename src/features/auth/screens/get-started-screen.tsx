import resolveAssetSource from 'expo-asset/build/resolveAssetSource';
import { StatusBar } from 'expo-status-bar';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { OnboardingStarIcon } from '@/features/auth/components/onboarding-star-icon';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

const HERO_IMAGE = require('../../../../assets/auth/hero-image.webp');

const resolvedHero = resolveAssetSource(HERO_IMAGE);

/** Max height of the hero band (share of screen). */
const HERO_MAX_HEIGHT_RATIO = 0.48;

/** Status bar / notch / dynamic island tint */
const NOTCH_BAR = '#1489E0';

function getHeroBandHeight(screenWidth: number, screenHeight: number) {
  const aspect =
    resolvedHero?.width && resolvedHero?.height && resolvedHero.height > 0
      ? resolvedHero.width / resolvedHero.height
      : 1;

  return Math.min(screenWidth / aspect, screenHeight * HERO_MAX_HEIGHT_RATIO);
}

export function GetStartedScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const openSignUp = useAuthModalStore((s) => s.openSignUp);
  const { goToOnboarding } = useAuthNavigation();

  const heroBandHeight = getHeroBandHeight(width, height);

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="light" />

      <View style={{ height: insets.top, backgroundColor: NOTCH_BAR }} />
      <SafeAreaView edges={['left', 'right']} style={styles.heroSafe}>
        <View style={[styles.heroImageWrap, { width, height: heroBandHeight }]}>
          <Image
            accessibilityIgnoresInvertColors
            accessibilityLabel="Visa journey illustration"
            resizeMode="contain"
            source={HERO_IMAGE}
            style={styles.heroImage}
          />
        </View>
      </SafeAreaView>

      <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.cardSafe}>
        <View className="flex-1 rounded-t-card bg-white px-6 pt-7 shadow-sheet">
          <View className="mb-4 flex-row items-center gap-2">
            <OnboardingStarIcon />
          </View>

          <Text className="text-display font-semibold text-ink">
            Get Started
          </Text>
          <Text className="mt-2 text-lg font-normal leading-7 text-ink-description">
            Start your visa application, track status, and manage your schengen
            journey.
          </Text>

          <View className="mt-8 gap-3 pb-2">
            <Button
              label="Create Account"
              variant="primary"
              onPress={() => openSignUp()}
            />
            <Button
              label="Continue as Guest"
              variant="outline"
              onPress={goToOnboarding}
              rightIcon="arrow-forward"
              rightIconColor="#6A92FF"
            />
          </View>

          <View className="mt-4 flex-row items-center justify-center pb-2">
            <Text className="text-[15px] leading-6 text-ink-muted">
              Already have an account?{' '}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => openSignIn()}
              hitSlop={10}
            >
              <Text className="text-[15px] font-semibold leading-6 text-brand-500">
                Sign in
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  heroSafe: {
    flexGrow: 0,
    flexShrink: 0,
    backgroundColor: '#ffffff',
  },
  heroImageWrap: {
    alignSelf: 'center',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  cardSafe: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});
