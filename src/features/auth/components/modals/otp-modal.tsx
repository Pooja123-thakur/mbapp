import { Text, View } from 'react-native';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { AuthHeader } from '@/components/ui/auth-header';
import { BackButton } from '@/components/ui/back-button';
import { toast } from '@/components/ui/toast';
import { OtpFields } from '@/features/auth/components/forms/otp-fields';
import { ModalHandleBar } from '@/features/auth/components/modals/modal-handle-bar';
import {
  useAuthResendOtp,
  useAuthVerifyOtp,
  useAuthVerifyResetPasswordOtp,
} from '@/features/auth/hooks/useAuthApiMutations';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { authForgotPassword } from '@/features/auth/services/authApi';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

export function OtpModalBody() {
  const otpCtx = useAuthModalStore((s) => s.otp);
  const backFromOtp = useAuthModalStore((s) => s.backFromOtp);
  const close = useAuthModalStore((s) => s.close);
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const openResetNewPassword = useAuthModalStore((s) => s.openResetNewPassword);
  const { completeAuthSuccess } = useAuthNavigation();
  const { syncAccessToken } = useAuthSession();
  const verify = useAuthVerifyOtp();
  const verifyReset = useAuthVerifyResetPasswordOtp();
  const resend = useAuthResendOtp();

  if (!otpCtx) {
    return null;
  }

  const { email, source } = otpCtx;
  const displayEmail = email.trim() || 'you@example.com';
  const subtitle = (
    <Text className="text-lg font-normal leading-7 text-ink-description">
      Enter your verification code we just sent to your{' '}
      <Text style={{ color: '#333740' }}>{displayEmail}</Text>
      {source === 'resetPassword' ? ' for password reset' : ''}
    </Text>
  );

  return (
    <View>
      <ModalHandleBar />
      <BackButton onPress={backFromOtp} />

      <AuthHeader title="OTP" subtitle={subtitle} />

      <OtpFields
        isVerifying={
          source === 'resetPassword' ? verifyReset.isPending : verify.isPending
        }
        isResending={resend.isPending}
        onVerify={async (code) => {
          if (source === 'resetPassword') {
            await verifyReset.mutateAsync({ email, otp: code });
            openResetNewPassword(code);
            return;
          }
          const result = await verify.mutateAsync({ email, code, source });
          if (result.tokens) {
            await syncAccessToken();
            close();
            completeAuthSuccess();
            return;
          }
          if (source === 'signUp') {
            openSignIn({
              prefillEmail: email,
              successToast:
                'Account created successfully. Please sign in to continue.',
            });
            return;
          }
          toast.error(
            'Could not complete sign-in. Check verify-otp response includes tokens.',
          );
        }}
        onResend={async () => {
          if (source === 'resetPassword') {
            await authForgotPassword({ email });
            return;
          }
          await resend.mutateAsync({ email, source });
        }}
      />
    </View>
  );
}
