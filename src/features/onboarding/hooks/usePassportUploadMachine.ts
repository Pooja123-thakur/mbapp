import { useCallback, useEffect, useRef, useState } from 'react';

export type PassportUploadPhase = 'idle' | 'uploading' | 'success' | 'failed';

export type PassportUploadFile = {
  uri: string;
  name: string;
  sizeLabel: string;
};

type UploadState = {
  phase: PassportUploadPhase;
  progress: number;
  file: PassportUploadFile | null;
};

type UploadInput = {
  fileName?: string;
  uri: string;
  forceSuccess?: boolean;
};

function clampProgress(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function formatFallbackFileName(uri: string): string {
  const file = uri.split('/').pop();
  return file && file.length > 0 ? file : 'passport-image.png';
}

export function createFileSizeLabel(seedText: string): string {
  // Pseudo-size for local mock flow until backend upload metadata is wired.
  const base = 180;
  const variance = (seedText.length * 7) % 80;
  return `${(base + variance).toFixed(1)}kb`;
}

export function usePassportUploadMachine() {
  const [state, setState] = useState<UploadState>({
    phase: 'idle',
    progress: 0,
    file: null,
  });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastInputRef = useRef<UploadInput | null>(null);

  const clearTimer = useCallback(() => {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const startUpload = useCallback(
    (params: UploadInput) => {
      clearTimer();
      lastInputRef.current = params;

      const shouldFail = params.forceSuccess ? false : Math.random() < 0.3;
      const failAt = 52;

      const nextFileName =
        params.fileName ?? formatFallbackFileName(params.uri);
      const nextFile: PassportUploadFile = {
        uri: params.uri,
        name: nextFileName,
        sizeLabel: createFileSizeLabel(nextFileName),
      };

      setState({
        phase: 'uploading',
        progress: 0,
        file: nextFile,
      });

      let current = 0;
      timerRef.current = setInterval(() => {
        const increment = current < 45 ? 8 : current < 80 ? 5 : 3;
        current = clampProgress(current + increment);

        if (shouldFail && current >= failAt) {
          clearTimer();
          setState((prev) => ({ ...prev, phase: 'failed', progress: failAt }));
          return;
        }

        if (current >= 100) {
          clearTimer();
          setState((prev) => ({ ...prev, phase: 'success', progress: 100 }));
          return;
        }

        setState((prev) => ({ ...prev, progress: current }));
      }, 120);
    },
    [clearTimer],
  );

  const retryUpload = useCallback(() => {
    const previous = lastInputRef.current;
    if (!previous) return;
    startUpload({ ...previous, forceSuccess: true });
  }, [startUpload]);

  const reset = useCallback(() => {
    clearTimer();
    setState({ phase: 'idle', progress: 0, file: null });
  }, [clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return {
    state,
    isReadyToContinue: state.phase === 'success' && Boolean(state.file),
    startUpload,
    retryUpload,
    reset,
  };
}
