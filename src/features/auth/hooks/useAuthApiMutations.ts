import { useMutation, useQueryClient } from '@tanstack/react-query';

import { isApiError } from '@/api/types/errors';
import { userProfileQueryKey } from '@/auth/hooks/useUserProfile';
import { toast } from '@/components/ui/toast';
import type { ResetPasswordValues } from '@/features/auth/schemas/reset-password.schema';
import type { ResetPasswordRequestValues } from '@/features/auth/schemas/reset-password-request.schema';
import type { SignInValues } from '@/features/auth/schemas/sign-in.schema';
import type { SignUpValues } from '@/features/auth/schemas/sign-up.schema';
import {
  authForgotPassword,
  authGoogleLogin,
  authResendOtp,
  authResetPassword,
  authSignIn,
  authSignUp,
  authVerifyOtp,
  authVerifyResetPasswordOtp,
} from '@/features/auth/services/authApi';
import type { OtpContext } from '@/features/auth/stores/authModalStore';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

function toastApiError(err: unknown, fallback = 'Something went wrong') {
  if (isApiError(err)) {
    toast.error(err.message);
    return;
  }
  toast.error(fallback);
}

export function useAuthGoogleLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credential: string) => authGoogleLogin(credential),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userProfileQueryKey });
    },
    onError: (e) => toastApiError(e, 'Google sign-in failed'),
  });
}

export function useAuthSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: SignInValues) => authSignIn(values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userProfileQueryKey });
    },
    onError: (e) => toastApiError(e),
  });
}

export function useAuthSignUp() {
  return useMutation({
    mutationFn: (values: SignUpValues) => authSignUp(values),
    onError: (e) => toastApiError(e),
  });
}

export function useAuthVerifyOtp() {
  return useMutation({
    mutationFn: (input: {
      email: string;
      code: string;
      source: OtpContext['source'];
    }) => authVerifyOtp(input),
    onError: (e) => toastApiError(e),
  });
}

export function useAuthResendOtp() {
  return useMutation({
    mutationFn: (input: { email: string; source: OtpContext['source'] }) =>
      authResendOtp(input),
    onError: (e) => toastApiError(e),
  });
}

export function useAuthForgotPassword() {
  return useMutation({
    mutationFn: (values: ResetPasswordRequestValues) =>
      authForgotPassword(values),
    onError: (e) => toastApiError(e),
  });
}

export function useAuthVerifyResetPasswordOtp() {
  return useMutation({
    mutationFn: (input: { email: string; otp: string }) =>
      authVerifyResetPasswordOtp(input),
    onError: (e) => toastApiError(e),
  });
}

function isPasswordResetOtpError(err: unknown): boolean {
  if (!isApiError(err)) return false;
  return /invalid|expired.*otp|otp.*invalid|otp.*expired/i.test(err.message);
}

export function useAuthResetPassword() {
  const otpCode = useAuthModalStore((s) => s.resetPasswordOtpCode);
  const email = useAuthModalStore((s) => s.otp?.email ?? '');

  return useMutation({
    mutationFn: (values: ResetPasswordValues) => {
      if (!otpCode) {
        return Promise.reject(
          new Error(
            'Missing OTP context. Open the reset flow from email → OTP.',
          ),
        );
      }
      return authResetPassword({
        email,
        otp: otpCode,
        new_password: values.password,
        confirm_password: values.confirmPassword,
      });
    },
    onError: (e) => {
      if (isPasswordResetOtpError(e)) {
        useAuthModalStore.getState().backFromReset();
      }
      toastApiError(e);
    },
  });
}
