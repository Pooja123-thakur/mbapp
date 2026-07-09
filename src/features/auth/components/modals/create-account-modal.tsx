import { Pressable, Text, View } from 'react-native';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { AuthHeader } from '@/components/ui/auth-header';
import { OrDivider } from '@/components/ui/or-divider';
import { toast } from '@/components/ui/toast';
import { CreateAccountFields } from '@/features/auth/components/forms/create-account-fields';
import { GoogleSignInSlot } from '@/features/auth/components/google-sign-in-slot';
import { ModalHandleBar } from '@/features/auth/components/modals/modal-handle-bar';
import { useAuthSignUp } from '@/features/auth/hooks/useAuthApiMutations';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

export function CreateAccountModalBody() {
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const openOtp = useAuthModalStore((s) => s.openOtp);
  const close = useAuthModalStore((s) => s.close);
  const { completeAuthSuccess } = useAuthNavigation();
  const { syncAccessToken } = useAuthSession();
  const signUp = useAuthSignUp();

  return (
    <View>
      <ModalHandleBar />
      <AuthHeader
        className="mb-4"
        title="Create Account"
        subtitle="Sign up to enjoy the features of Schengen visa Itinerary App"
      />

      <CreateAccountFields
        className="gap-3"
        submitting={signUp.isPending}
        onSubmitted={async (values) => {
          try {
            const result = await signUp.mutateAsync(values);
            if (result.tokens) {
              await syncAccessToken();
              close();
              toast.success('Account created successfully. Welcome.');
              completeAuthSuccess();
              return;
            }
            toast.success(
              'Verification code sent. Check your email to finish creating your account.',
            );
            openOtp(values.email, 'signUp');
          } catch {
            /* mutation onError already showed toast */
          }
        }}
      />

      <OrDivider className="my-4" />

      <GoogleSignInSlot formBusy={signUp.isPending} />

      <View className="mt-4 flex-row items-center justify-center pb-2">
        <Text className="text-[15px] leading-6 text-ink-muted">
          Already have an account?{' '}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => openSignIn()}
          hitSlop={10}
        >
          <Text className="text-[15px] font-semibold leading-6 text-brand-500">
            Sign in
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
