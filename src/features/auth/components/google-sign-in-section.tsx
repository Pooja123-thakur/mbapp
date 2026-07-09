import { Text, View } from 'react-native';

import { SocialGoogleButton } from '@/components/ui/social-google-button';
import { useGoogleSignIn } from '@/features/auth/hooks/useGoogleSignIn';

export type GoogleSignInSectionProps = {
  formBusy?: boolean;
};

export function GoogleSignInSection({
  formBusy = false,
}: GoogleSignInSectionProps) {
  const { signInWithGoogle, isGoogleLoading, isModuleReady, moduleError } =
    useGoogleSignIn();

  if (!isModuleReady && moduleError) {
    return (
      <View>
        <SocialGoogleButton disabled label="Continue with Google" />
        <Text className="mt-2 text-center text-xs text-ink-destructive">
          {moduleError}
        </Text>
        <Text className="mt-1 text-center text-xs text-ink-muted">
          Rebuild the dev client: eas build --profile development --platform
          android
        </Text>
      </View>
    );
  }

  return (
    <SocialGoogleButton
      onPress={() => void signInWithGoogle()}
      disabled={isGoogleLoading || formBusy || !isModuleReady}
      loading={isGoogleLoading}
      label={isGoogleLoading ? 'Signing in...' : 'Continue with Google'}
    />
  );
}
