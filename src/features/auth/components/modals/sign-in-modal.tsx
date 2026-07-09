import { Pressable, Text, View } from 'react-native';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { AuthHeader } from '@/components/ui/auth-header';
import { OrDivider } from '@/components/ui/or-divider';
import { toast } from '@/components/ui/toast';
import { SignInFields } from '@/features/auth/components/forms/sign-in-fields';
import { GoogleSignInSlot } from '@/features/auth/components/google-sign-in-slot';
import { ModalHandleBar } from '@/features/auth/components/modals/modal-handle-bar';
import { useAuthSignIn } from '@/features/auth/hooks/useAuthApiMutations';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

export function SignInModalBody() {
  const openSignUp = useAuthModalStore((s) => s.openSignUp);
  const openOtp = useAuthModalStore((s) => s.openOtp);
  const openReset = useAuthModalStore((s) => s.openResetPassword);
  const close = useAuthModalStore((s) => s.close);
  const prefillEmail = useAuthModalStore((s) => s.signInPrefillEmail);
  const { completeAuthSuccess } = useAuthNavigation();
  const { syncAccessToken } = useAuthSession();
  const signIn = useAuthSignIn();

  return (
    <View>
      <ModalHandleBar />
      <AuthHeader
        title="Welcome back!"
        subtitle="Start your visa application, track status, and manage your schengen journey."
      />

      <SignInFields
        key={prefillEmail ?? 'sign-in'}
        defaultEmail={prefillEmail ?? ''}
        submitting={signIn.isPending}
        onSubmitted={async (values) => {
          try {
            const result = await signIn.mutateAsync(values);
            if (result.tokens) {
              await syncAccessToken();
              close();
              toast.success('Signed in successfully. Welcome back.');
              completeAuthSuccess();
              return;
            }
            toast.info('We sent a verification code to your email.');
            openOtp(values.email, 'signIn');
          } catch {
            /* mutation onError already showed toast */
          }
        }}
        onForgotPassword={openReset}
      />

      <OrDivider />

      <GoogleSignInSlot formBusy={signIn.isPending} />

      <View className="mt-4 flex-row items-center justify-center pb-1">
        <Text className="text-[15px] leading-6 text-ink-muted">
          Need an account?{' '}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => openSignUp()}
          hitSlop={10}
        >
          <Text className="text-[15px] font-semibold leading-6 text-brand-500">
            Create one
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
