import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="smart-gate" />
      <Stack.Screen name="destination" />
      <Stack.Screen name="visa-guide" />
      <Stack.Screen name="setup-profile" />
      <Stack.Screen name="purpose-of-travel" />
      <Stack.Screen name="appointment-slot" />
      <Stack.Screen name="upload-passport" />
      <Stack.Screen name="passport-processing" />
      <Stack.Screen name="passport-details-review" />
      <Stack.Screen name="prepare-visa-appointment" />
      <Stack.Screen name="whos-traveling" />
      <Stack.Screen name="travel-services" />
      <Stack.Screen name="order-summary" />
      <Stack.Screen name="secure-payment" />
      <Stack.Screen name="application-created" />
      <Stack.Screen name="destination-processing" />
    </Stack>
  );
}
