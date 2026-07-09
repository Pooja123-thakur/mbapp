import { RequireAuthGate } from '@/auth/components/require-auth-gate';
import { OrderSummaryScreen } from '@/features/onboarding/screens/order-summary-screen';

export default function OrderSummaryRoute() {
  return (
    <RequireAuthGate>
      <OrderSummaryScreen />
    </RequireAuthGate>
  );
}
