import { View } from 'react-native';

import { AuthHeader } from '@/components/ui/auth-header';
import { BackButton } from '@/components/ui/back-button';
import { toast } from '@/components/ui/toast';
import { ResetPasswordFields } from '@/features/auth/components/forms/reset-password-fields';
import { ModalHandleBar } from '@/features/auth/components/modals/modal-handle-bar';
import { useAuthResetPassword } from '@/features/auth/hooks/useAuthApiMutations';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

export function ResetPasswordModalBody() {
  const backFromReset = useAuthModalStore((s) => s.backFromReset);
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const reset = useAuthResetPassword();

  return (
    <View>
      <ModalHandleBar />
      <BackButton onPress={backFromReset} />

      <AuthHeader
        title="Password Reset"
        subtitle="Set a new password to securely access your account and continue your journey."
      />

      <ResetPasswordFields
        submitting={reset.isPending}
        onSubmitted={async (values) => {
          try {
            await reset.mutateAsync(values);
            toast.success('Password updated. You can sign in.');
            openSignIn();
          } catch {
            /* mutation onError already showed toast */
          }
        }}
      />
    </View>
  );
}
