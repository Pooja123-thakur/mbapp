import { create } from 'zustand';

import type {
  PassportExtractedData,
  PassportOcrStatus,
  PassportUploadedImage,
} from '@/features/onboarding/types/passportOcr';

type PassportOcrStore = {
  status: PassportOcrStatus;
  uploadedImage: PassportUploadedImage | null;
  extractedData: PassportExtractedData | null;
  confidence: number | null;
  message: string | null;
  setUploadedImage: (image: PassportUploadedImage) => void;
  setStatus: (status: PassportOcrStatus) => void;
  setResult: (params: {
    status: Extract<PassportOcrStatus, 'success' | 'low_confidence' | 'failed'>;
    extractedData?: PassportExtractedData;
    confidence?: number;
    message?: string;
  }) => void;
  clearPassportOcr: () => void;
};

export const usePassportOcrStore = create<PassportOcrStore>((set) => ({
  status: 'idle',
  uploadedImage: null,
  extractedData: null,
  confidence: null,
  message: null,

  setUploadedImage: (image) =>
    set({
      uploadedImage: image,
      status: 'uploading',
      message: null,
    }),

  setStatus: (status) => set({ status }),

  setResult: ({ status, extractedData, confidence, message }) =>
    set({
      status,
      extractedData: extractedData ?? null,
      confidence: confidence ?? null,
      message: message ?? null,
    }),

  clearPassportOcr: () =>
    set({
      status: 'idle',
      uploadedImage: null,
      extractedData: null,
      confidence: null,
      message: null,
    }),
}));
