import { create } from 'zustand';

export type AuthModalKind =
  | 'none'
  | 'signIn'
  | 'signUp'
  | 'otp'
  | 'resetRequest'
  | 'resetPassword';

export type OtpContext = {
  email: string;
  source: 'signIn' | 'signUp' | 'resetPassword';
};

type ResetDraft = {
  resetPasswordOtpCode: string | null;
  resetPasswordToken: string | null;
};

/** Matches auth sheet slide-out duration so Sign In reopens like Get Started. */
export const AUTH_SIGN_IN_REOPEN_MS = 260;

type OpenAuthModalOptions = {
  /** Keep the user on the current screen after auth (e.g. Profile tab). */
  stayOnScreen?: boolean;
};

type OpenSignInOptions = OpenAuthModalOptions & {
  prefillEmail?: string;
  /** Shown after the Sign In sheet is mounted (e.g. post-signup OTP). */
  successToast?: string;
};

type AuthModalStore = ResetDraft & {
  kind: AuthModalKind;
  otp: OtpContext | null;
  signInPrefillEmail: string | null;
  authSuccessToast: string | null;
  stayOnScreenAfterAuth: boolean;
  consumeStayOnScreen: () => boolean;
  clearAuthSuccessToast: () => void;
  openSignIn: (options?: OpenSignInOptions) => void;
  openSignUp: (options?: OpenAuthModalOptions) => void;
  close: () => void;
  openOtp: (
    email: string,
    source: 'signIn' | 'signUp' | 'resetPassword',
  ) => void;
  /** Step 1: email to receive OTP */
  openResetPassword: () => void;
  /** After OTP step succeeds in reset flow → new password */
  openResetNewPassword: (otpCode: string, resetToken?: string | null) => void;
  /** From OTP sheet back chevron */
  backFromOtp: () => void;
  /** From reset email sheet back */
  backFromResetRequest: () => void;
  /** From new-password sheet back (to OTP) */
  backFromReset: () => void;
};

const initialResetDraft: ResetDraft = {
  resetPasswordOtpCode: null,
  resetPasswordToken: null,
};

let signInReopenTimer: ReturnType<typeof setTimeout> | null = null;

function clearSignInReopenTimer() {
  if (signInReopenTimer) {
    clearTimeout(signInReopenTimer);
    signInReopenTimer = null;
  }
}

export const useAuthModalStore = create<AuthModalStore>((set, get) => ({
  kind: 'none',
  otp: null,
  signInPrefillEmail: null,
  authSuccessToast: null,
  stayOnScreenAfterAuth: false,
  ...initialResetDraft,

  consumeStayOnScreen: () => {
    const { stayOnScreenAfterAuth } = get();
    set({ stayOnScreenAfterAuth: false });
    return stayOnScreenAfterAuth;
  },

  clearAuthSuccessToast: () => set({ authSuccessToast: null }),

  openSignIn: (options) => {
    clearSignInReopenTimer();
    const prefillEmail = options?.prefillEmail?.trim() || null;
    const successToast = options?.successToast?.trim() || null;
    const stayOnScreenAfterAuth =
      options?.stayOnScreen === true || get().stayOnScreenAfterAuth;
    const { kind } = get();
    const signInState = {
      kind: 'signIn' as const,
      otp: null,
      signInPrefillEmail: prefillEmail,
      authSuccessToast: successToast,
      stayOnScreenAfterAuth,
      ...initialResetDraft,
    };

    if (kind === 'none' || kind === 'signIn') {
      set(signInState);
      return;
    }

    set({
      kind: 'none',
      otp: null,
      signInPrefillEmail: prefillEmail,
      authSuccessToast: null,
      stayOnScreenAfterAuth,
      ...initialResetDraft,
    });
    signInReopenTimer = setTimeout(() => {
      signInReopenTimer = null;
      set(signInState);
    }, AUTH_SIGN_IN_REOPEN_MS);
  },

  openSignUp: (options) => {
    clearSignInReopenTimer();
    const stayOnScreenAfterAuth =
      options?.stayOnScreen === true || get().stayOnScreenAfterAuth;
    set({
      kind: 'signUp',
      otp: null,
      signInPrefillEmail: null,
      authSuccessToast: null,
      stayOnScreenAfterAuth,
      ...initialResetDraft,
    });
  },

  close: () => {
    clearSignInReopenTimer();
    set({
      kind: 'none',
      otp: null,
      signInPrefillEmail: null,
      authSuccessToast: null,
      stayOnScreenAfterAuth: false,
      ...initialResetDraft,
    });
  },

  openOtp: (email, source) => {
    const { stayOnScreenAfterAuth } = get();
    set({
      kind: 'otp',
      otp: { email, source },
      stayOnScreenAfterAuth,
      ...initialResetDraft,
    });
  },

  openResetPassword: () =>
    set({
      kind: 'resetRequest',
      otp: null,
      ...initialResetDraft,
    }),

  openResetNewPassword: (otpCode, resetToken = null) => {
    const { otp } = get();
    if (!otp || otp.source !== 'resetPassword') return;
    set({
      kind: 'resetPassword',
      otp,
      resetPasswordOtpCode: otpCode,
      resetPasswordToken: resetToken ?? null,
    });
  },

  backFromOtp: () => {
    const { otp, stayOnScreenAfterAuth } = get();
    if (!otp) {
      set({
        kind: 'none',
        otp: null,
        stayOnScreenAfterAuth: false,
        ...initialResetDraft,
      });
      return;
    }
    if (otp.source === 'resetPassword') {
      set({ kind: 'resetRequest', otp: null, ...initialResetDraft });
      return;
    }
    set({
      kind: otp.source === 'signIn' ? 'signIn' : 'signUp',
      otp: null,
      stayOnScreenAfterAuth,
      ...initialResetDraft,
    });
  },

  backFromResetRequest: () =>
    set({ kind: 'signIn', otp: null, ...initialResetDraft }),

  backFromReset: () => {
    const { otp } = get();
    if (otp?.source === 'resetPassword') {
      set({
        kind: 'otp',
        otp,
        resetPasswordOtpCode: null,
        resetPasswordToken: null,
      });
      return;
    }
    set({ kind: 'signIn', otp: null, ...initialResetDraft });
  },
}));
