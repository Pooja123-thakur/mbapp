import { Stack } from 'expo-router';

export default function ApplicationLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'none' }}>
      <Stack.Screen name="about-you" />
      <Stack.Screen name="passport" options={{ animation: 'none' }} />
    </Stack>
  );
}
