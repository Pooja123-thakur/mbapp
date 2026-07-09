import '../global.css';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform, Text, TextInput } from 'react-native';

import { useAuthSessionStore } from '@/auth/stores/authSessionStore';
import { getClientEnv } from '@/config/env';
import { AppProviders } from '@/providers/AppProviders';

SplashScreen.preventAutoHideAsync();

type TextLikeComponent = {
  defaultProps?: {
    style?: unknown;
  };
};

function applyDefaultFontFamily() {
  const defaultFont = Platform.select({
    web: 'Inter, system-ui, -apple-system, Segoe UI, sans-serif',
    default: 'Inter_400Regular',
  });

  const textComponent = Text as unknown as TextLikeComponent;
  const textInputComponent = TextInput as unknown as TextLikeComponent;

  textComponent.defaultProps = textComponent.defaultProps || {};
  textComponent.defaultProps.style = [
    { fontFamily: defaultFont, fontWeight: 'normal' },
    textComponent.defaultProps.style,
  ];

  textInputComponent.defaultProps = textInputComponent.defaultProps || {};
  textInputComponent.defaultProps.style = [
    { fontFamily: defaultFont, fontWeight: 'normal' },
    textInputComponent.defaultProps.style,
  ];
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const authHydrated = useAuthSessionStore((s) => s.hydrated);

  useEffect(() => {
    getClientEnv();
  }, []);

  useEffect(() => {
    if (!fontsLoaded || !authHydrated) return;

    applyDefaultFontFamily();
    void SplashScreen.hideAsync();
  }, [fontsLoaded, authHydrated]);

  if (!fontsLoaded || !authHydrated) {
    return null;
  }

  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="onboarding" options={{ animation: 'none' }} />
        <Stack.Screen
          name="application"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="appointment-checklist"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
        <Stack.Screen
          name="slots"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="docs/application-details"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="profile"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
    </AppProviders>
  );
}
