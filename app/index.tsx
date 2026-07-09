import { Redirect } from 'expo-router';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { GetStartedScreen } from '@/features/auth/screens/get-started-screen';

export default function Index() {
  const { hydrated, isSignedIn } = useAuthSession();

  if (!hydrated) {
    return null;
  }

  if (isSignedIn) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  return <GetStartedScreen />;
}
