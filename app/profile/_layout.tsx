import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="payment-invoice" />
      <Stack.Screen name="wallet" />
      <Stack.Screen name="travellers" />
      <Stack.Screen name="security-privacy" />
      <Stack.Screen name="help-support" />
      <Stack.Screen name="about" />
    </Stack>
  );
}
