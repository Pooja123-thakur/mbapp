import type {
  AuthModalKind,
  OtpContext,
} from '@/features/auth/stores/authModalStore';

/** Stable key per auth popup — remount Toast so messages do not leak across steps. */
export function authToastScopeKey(
  kind: AuthModalKind,
  otp: OtpContext | null,
): string {
  if (kind === 'none') {
    return 'none';
  }
  if (kind === 'otp' && otp) {
    return `otp-${otp.source}`;
  }
  return kind;
}

/** Screen Y of the white sheet top (matches `sheetDock` + shell safe-area padding). */
export function authSheetTopOnScreen(input: {
  layoutH: number;
  insetsTop: number;
  tallSheet: boolean;
  tallTopRatio: number;
  maxSheetWithKeyboard: number;
  sheetDockBottom: number;
}): number {
  const {
    layoutH,
    insetsTop,
    tallSheet,
    tallTopRatio,
    maxSheetWithKeyboard,
    sheetDockBottom,
  } = input;

  if (tallSheet) {
    const dockTopInShell = Math.max(
      0,
      Math.round(layoutH * tallTopRatio) - insetsTop,
    );
    return insetsTop + dockTopInShell;
  }

  return Math.max(insetsTop, layoutH - maxSheetWithKeyboard - sheetDockBottom);
}

/** Place toast just inside the sheet, below the drag handle and close button. */
export function authToastTopOffset(sheetTopOnScreen: number): number {
  return sheetTopOnScreen + 52;
}
