import { RequireAuthGate } from '@/auth/components/require-auth-gate';
import { SecurePaymentScreen } from '@/features/onboarding/screens/secure-payment-screen';

export default function SecurePaymentRoute() {
  return (
    <RequireAuthGate subtitle="Sign in to complete your payment and receive your booking confirmation.">
      <SecurePaymentScreen />
    </RequireAuthGate>
  );
}
