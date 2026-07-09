import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { type ReactNode, useEffect, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  type KeyboardEvent,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  UIManager,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import {
  dismissToast,
  toast,
  TOAST_VISIBILITY_MS,
} from '@/components/ui/toast';
import { toastConfig } from '@/components/ui/toast-config';
import { AuthModalKeyboardScroll } from '@/features/auth/components/modals/auth-modal-keyboard-scroll';
import { CreateAccountModalBody } from '@/features/auth/components/modals/create-account-modal';
import { OtpModalBody } from '@/features/auth/components/modals/otp-modal';
import { ResetPasswordModalBody } from '@/features/auth/components/modals/reset-password-modal';
import { ResetPasswordRequestModalBody } from '@/features/auth/components/modals/reset-password-request-modal';
import { SignInModalBody } from '@/features/auth/components/modals/sign-in-modal';
import type { AuthModalKind } from '@/features/auth/stores/authModalStore';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';
import {
  authSheetTopOnScreen,
  authToastTopOffset,
} from '@/features/auth/utils/auth-toast-scope';

const SHEET_RADIUS = 28;
/** Non-sign-in auth sheets: use Create Account's taller layout for consistent rhythm. */
const TALL_SHEET_TOP_RATIO_SIGN_UP = 0.08;

function isTallAuthSheet(kind: AuthModalKind): boolean {
  return kind !== 'none' && kind !== 'signIn';
}

function isPasswordResetSheet(kind: AuthModalKind): boolean {
  return kind === 'resetRequest' || kind === 'resetPassword';
}

function tallSheetTopRatio(kind: AuthModalKind): number {
  if (!isTallAuthSheet(kind)) return 0;
  return TALL_SHEET_TOP_RATIO_SIGN_UP;
}

/** Dev clients built before `expo-blur` was added have no native ExpoBlurView — avoid mounting BlurView. */
function canUseNativeBlur(): boolean {
  if (Platform.OS === 'web') return false;
  try {
    if (typeof UIManager.hasViewManagerConfig === 'function') {
      return UIManager.hasViewManagerConfig('ExpoBlurView');
    }
    return UIManager.getViewManagerConfig?.('ExpoBlurView') != null;
  } catch {
    return false;
  }
}

function ModalBackdrop() {
  const useBlur = canUseNativeBlur();

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      {Platform.OS === 'web' || !useBlur ? (
        <View
          style={[
            StyleSheet.absoluteFillObject,
            { backgroundColor: 'rgba(15, 23, 42, 0.52)' },
          ]}
        />
      ) : (
        <>
          <BlurView
            intensity={48}
            tint="light"
            style={StyleSheet.absoluteFillObject}
          />
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: 'rgba(15, 23, 42, 0.22)' },
            ]}
          />
        </>
      )}
    </View>
  );
}

function renderSheet(kind: AuthModalKind): ReactNode {
  switch (kind) {
    case 'none':
      return null;
    case 'signIn':
      return <SignInModalBody />;
    case 'signUp':
      return <CreateAccountModalBody />;
    case 'otp':
      return <OtpModalBody />;
    case 'resetRequest':
      return <ResetPasswordRequestModalBody />;
    case 'resetPassword':
      return <ResetPasswordModalBody />;
  }
}

function getSheetAnimationKey(kind: AuthModalKind): string {
  if (kind === 'none') return 'idle';
  if (kind === 'signIn') return 'signIn';
  if (kind === 'signUp') return 'signUp';
  if (kind === 'resetRequest' || kind === 'resetPassword') return 'resetFlow';
  return kind;
}

export function AuthModalHost() {
  const kind = useAuthModalStore((s) => s.kind);
  const close = useAuthModalStore((s) => s.close);
  const authSuccessToast = useAuthModalStore((s) => s.authSuccessToast);
  const clearAuthSuccessToast = useAuthModalStore(
    (s) => s.clearAuthSuccessToast,
  );
  const visible = kind !== 'none';
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();
  const screen = Dimensions.get('screen');
  /** Full-screen overlay (fixed) so dim layer never leaves a strip at the bottom. */
  const overlayW = Math.max(winW, screen.width);
  const overlayH = Math.max(winH, screen.height);
  /** Sheet layout tracks the live window so Android IME resize does not fight manual bottom offsets. */
  const layoutH = winH;

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (!visible) {
      setKeyboardHeight(0);
      return;
    }

    const showEvt =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = (e: KeyboardEvent) => {
      setKeyboardHeight(e.endCoordinates.height);
    };
    const onHide = () => setKeyboardHeight(0);

    const subShow = Keyboard.addListener(showEvt, onShow);
    const subHide = Keyboard.addListener(hideEvt, onHide);
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, [visible]);

  // Ensure step transitions (e.g. Sign In -> OTP) don't carry a stale keyboard
  // inset that can visually compress tall sheets.
  useEffect(() => {
    if (!visible) return;
    Keyboard.dismiss();
    setKeyboardHeight(0);
  }, [kind, visible]);

  const maxSheet = Math.min(
    Math.round(layoutH * 0.92),
    layoutH - insets.top - 8,
  );
  const maxSheetWithKeyboard =
    keyboardHeight > 0
      ? Math.min(maxSheet, layoutH - insets.top - keyboardHeight - 8)
      : maxSheet;
  const sheetKey = getSheetAnimationKey(kind);
  const sheetBottomPad = Math.max(insets.bottom, 16);
  const tallSheet = isTallAuthSheet(kind);
  const tallTopRatio = tallSheetTopRatio(kind);
  /** Bottom sheet (Sign In): lift above the keyboard on all platforms. */
  const sheetDockBottom = !tallSheet && keyboardHeight > 0 ? keyboardHeight : 0;
  /**
   * Tall sheets can use keyboard inset, but OTP should stay full-height to avoid
   * the half-sheet appearance when transitioning from credential forms.
   */
  const tallSheetKeyboardInset =
    tallSheet && kind !== 'otp' && keyboardHeight > 0 ? keyboardHeight : 0;
  const keyboardAvoidBehavior = Platform.OS === 'ios' ? 'padding' : 'height';
  const keyboardAvoidOffset = insets.top;
  /** Android bottom sheet: lift the dock only (KAV + lift doubles the offset). */
  const keyboardAvoidingEnabled =
    keyboardHeight > 0 && (Platform.OS === 'ios' || tallSheet);

  const sheetTopOnScreen = authSheetTopOnScreen({
    layoutH,
    insetsTop: insets.top,
    tallSheet,
    tallTopRatio,
    maxSheetWithKeyboard,
    sheetDockBottom,
  });
  const toastTopOffset = authToastTopOffset(sheetTopOnScreen);

  useEffect(() => {
    if (!visible) {
      dismissToast();
    }
  }, [visible]);

  useEffect(() => {
    if (!visible || kind !== 'signIn' || !authSuccessToast) return;

    const timer = setTimeout(() => {
      toast.success(authSuccessToast);
      clearAuthSuccessToast();
    }, 80);

    return () => clearTimeout(timer);
  }, [visible, kind, authSuccessToast, clearAuthSuccessToast]);

  const sheetContent = (
    <Animated.View
      key={sheetKey}
      entering={SlideInDown.duration(280).easing(Easing.out(Easing.cubic))}
      exiting={SlideOutDown.duration(220).easing(Easing.in(Easing.cubic))}
      style={[
        styles.sheet,
        !tallSheet && styles.sheetClip,
        styles.sheetTall,
        {
          paddingBottom: sheetBottomPad,
          paddingHorizontal: 24,
          paddingTop: 4,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        hitSlop={12}
        onPress={close}
        style={styles.closeBtn}
      >
        <Ionicons name="close" size={22} color="#3f3f46" />
      </Pressable>

      <AuthModalKeyboardScroll
        keyboardHeight={keyboardHeight}
        extraBottomInset={sheetBottomPad}
        contentContainerStyle={[
          styles.scrollContent,
          tallSheet && styles.scrollContentTall,
          tallSheet &&
            isPasswordResetSheet(kind) &&
            styles.scrollContentPasswordReset,
        ]}
      >
        {renderSheet(kind)}
      </AuthModalKeyboardScroll>
    </Animated.View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={close}
      {...(Platform.OS === 'android' ? { statusBarTranslucent: true } : {})}
      {...(Platform.OS === 'ios'
        ? { presentationStyle: 'overFullScreen' as const }
        : {})}
    >
      <View
        style={[
          styles.modalRoot,
          {
            minWidth: overlayW,
            minHeight: overlayH,
            // Opaque safety net under blur so any sub-pixel / system strip never shows the screen behind.
            backgroundColor: 'rgba(15, 23, 42, 0.52)',
          },
        ]}
      >
        <ModalBackdrop />

        {/* Plain View + top inset only: SafeAreaView bottom was leaving a transparent strip on Android (esp. reopen). */}
        <View style={[styles.shell, { paddingTop: insets.top }]}>
          <View style={styles.column}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
              style={StyleSheet.absoluteFillObject}
              onPress={close}
            />

            {/* Sign In: bottom sheet + maxHeight. Other auth: full width, tall sheet with shared Create Account height behavior. */}
            <View
              style={[
                styles.sheetDock,
                tallSheet
                  ? {
                      top: Math.max(
                        0,
                        Math.round(layoutH * tallTopRatio) - insets.top,
                      ),
                      bottom: 0,
                      paddingBottom: tallSheetKeyboardInset,
                    }
                  : {
                      maxHeight: maxSheetWithKeyboard,
                      bottom: sheetDockBottom,
                    },
              ]}
            >
              <KeyboardAvoidingView
                behavior={keyboardAvoidBehavior}
                enabled={keyboardAvoidingEnabled}
                keyboardVerticalOffset={keyboardAvoidOffset}
                style={[styles.kav, styles.kavFill]}
              >
                {sheetContent}
              </KeyboardAvoidingView>
            </View>
          </View>
        </View>

        <View pointerEvents="box-none" style={styles.toastLayer}>
          <Toast
            key={visible ? 'auth-modal' : 'auth-modal-closed'}
            config={toastConfig}
            position="top"
            topOffset={toastTopOffset}
            visibilityTime={TOAST_VISIBILITY_MS}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  toastLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    elevation: 100,
  },
  shell: {
    flex: 1,
    zIndex: 1,
    elevation: 1,
  },
  column: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
    elevation: 1,
  },
  sheetDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    width: '100%',
  },
  kav: {
    width: '100%',
  },
  kavFill: {
    flex: 1,
    minHeight: 0,
  },
  sheet: {
    position: 'relative',
    width: '100%',
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    backgroundColor: '#ffffff',
    elevation: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 40,
  },
  sheetClip: {
    overflow: 'hidden',
  },
  sheetTall: {
    flex: 1,
    minHeight: 0,
  },
  closeBtn: {
    position: 'absolute',
    right: 12,
    top: 8,
    zIndex: 10,
    borderRadius: 999,
    backgroundColor: '#f4f4f5',
    padding: 6,
  },
  scrollContent: {
    paddingTop: 4,
    paddingBottom: 8,
    flexGrow: 1,
  },
  scrollContentTall: {
    paddingBottom: 40,
  },
  /** Extra end padding on long reset steps so CTAs clear the home indicator when scrolled. */
  scrollContentPasswordReset: {
    paddingBottom: 48,
  },
});
