import { Text, View } from 'react-native';

import { SocialGoogleButton } from '@/components/ui/social-google-button';
import { isGoogleSignInConfigured } from '@/config/googleAuth';
import { GoogleSignInSection } from '@/features/auth/components/google-sign-in-section';

export type GoogleSignInSlotProps = {
  formBusy?: boolean;
};

/**
 * Renders Google sign-in button.
 * If native module isn't available, shows helpful message.
 */
export function GoogleSignInSlot({ formBusy = false }: GoogleSignInSlotProps) {
  const configured = isGoogleSignInConfigured();

  if (!configured) {
    return (
      <SocialGoogleButton disabled label="Google sign-in not configured" />
    );
  }

  // GoogleSignInSection will handle module readiness internally
  return <GoogleSignInSection formBusy={formBusy} />;
}
