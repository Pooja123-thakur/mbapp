import Toast from 'react-native-toast-message';

/** Readable on auth modals; avoids the default ~4s feel. */
export const TOAST_VISIBILITY_MS = 8000;

/** Clears the active toast (call when switching auth popups or closing the modal). */
export function dismissToast() {
  Toast.hide();
}

export const toast = {
  success(message: string) {
    Toast.show({
      type: 'success',
      text1: message,
      visibilityTime: TOAST_VISIBILITY_MS,
      autoHide: true,
    });
  },
  error(message: string) {
    Toast.show({
      type: 'error',
      text1: message,
      visibilityTime: TOAST_VISIBILITY_MS,
      autoHide: true,
    });
  },
  info(message: string) {
    Toast.show({
      type: 'info',
      text1: message,
      visibilityTime: TOAST_VISIBILITY_MS,
      autoHide: true,
    });
  },
  savedSuccessfully() {
    Toast.show({
      type: 'savedSuccess',
      text1: 'Saved Successfully',
      text2: 'Your changes have been saved successfully',
      visibilityTime: 3500,
      autoHide: true,
    });
  },
  dismiss: dismissToast,
};
