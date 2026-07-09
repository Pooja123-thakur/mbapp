import { Stack } from 'expo-router';

export default function SlotsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="choose-service" />
      <Stack.Screen name="booking-details" />
      <Stack.Screen name="alert-details" />
      <Stack.Screen name="get-slot-alert" />
      <Stack.Screen name="activate-slot-monitoring" />
      <Stack.Screen name="review-slot-alert-pay" />
      <Stack.Screen name="slot-alert-success" />
      <Stack.Screen name="review-slot-booking-pay" />
      <Stack.Screen name="slot-booking-success" />
    </Stack>
  );
}
