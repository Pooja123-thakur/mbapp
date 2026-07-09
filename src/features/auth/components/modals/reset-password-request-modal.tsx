import { Text, View } from 'react-native';

import { AuthHeader } from '@/components/ui/auth-header';
import { BackButton } from '@/components/ui/back-button';
import { ResetPasswordRequestFields } from '@/features/auth/components/forms/reset-password-request-fields';
import { ModalHandleBar } from '@/features/auth/components/modals/modal-handle-bar';
import { useAuthForgotPassword } from '@/features/auth/hooks/useAuthApiMutations';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

const subtitle = (
  <Text className="text-lg font-normal leading-7 text-ink-description">
    Enter your registered email address to receive a verification{' '}
    <Text className="font-semibold text-ink">OTP</Text> and securely reset your
    password.
  </Text>
);

export function ResetPasswordRequestModalBody() {
  const backFromResetRequest = useAuthModalStore((s) => s.backFromResetRequest);
  const openOtp = useAuthModalStore((s) => s.openOtp);
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const forgot = useAuthForgotPassword();

  return (
    <View>
      <ModalHandleBar />
      <BackButton onPress={backFromResetRequest} />

      <AuthHeader title="Password Reset" subtitle={subtitle} />

      <ResetPasswordRequestFields
        submitting={forgot.isPending}
        onSubmitted={async ({ email }) => {
          try {
            await forgot.mutateAsync({ email });
            openOtp(email, 'resetPassword');
          } catch {
            /* mutation onError already showed toast */
          }
        }}
        onSignIn={openSignIn}
      />
    </View>
  );
}
