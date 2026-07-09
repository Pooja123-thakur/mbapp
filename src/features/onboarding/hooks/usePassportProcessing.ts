import { useCallback, useEffect, useRef, useState } from 'react';

import { runPassportProcessing } from '@/features/onboarding/services/passportProcessing';
import { usePassportOcrStore } from '@/features/onboarding/store/passportOcrStore';

export type PassportProcessingState =
  | 'idle'
  | 'processing'
  | 'completed'
  | 'failed';

export function usePassportProcessing() {
  const uploadedImage = usePassportOcrStore((s) => s.uploadedImage);
  const status = usePassportOcrStore((s) => s.status);
  const message = usePassportOcrStore((s) => s.message);
  const setStatus = usePassportOcrStore((s) => s.setStatus);
  const setResult = usePassportOcrStore((s) => s.setResult);
  const [state, setState] = useState<PassportProcessingState>('idle');
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const start = useCallback(async () => {
    if (!uploadedImage) {
      setState('failed');
      setResult({
        status: 'failed',
        message: 'No passport image found. Please upload again.',
      });
      return;
    }

    setStatus('processing');
    setState('processing');
    try {
      const result = await runPassportProcessing(uploadedImage.uri);
      if (!mountedRef.current) return;

      setResult({
        status: result.status,
        extractedData: result.data,
        confidence: result.confidence,
        message: result.message,
      });

      setState('completed');
    } catch {
      if (!mountedRef.current) return;
      setResult({
        status: 'failed',
        message:
          'We couldn’t clearly read your passport. Please upload a clearer image.',
      });
      setState('failed');
    }
  }, [setResult, setStatus, uploadedImage]);

  return {
    ocrStatus: status,
    ocrMessage: message,
    state,
    isProcessing: state === 'processing',
    start,
  };
}
