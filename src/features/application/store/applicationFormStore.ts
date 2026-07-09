import { create } from 'zustand';

import { appStorage } from '@/lib/mmkv';

const APPLICATION_STEP_KEY = 'application.currentStep';

function readNumber(key: string, fallback: number) {
  const value = appStorage.getNumber(key);
  return typeof value === 'number' && value > 0 ? value : fallback;
}

type ApplicationFormStore = {
  applicationStep: number;
  setApplicationStep: (step: number) => void;
  resetApplicationForm: () => void;
};

export const useApplicationFormStore = create<ApplicationFormStore>((set) => ({
  applicationStep: readNumber(APPLICATION_STEP_KEY, 1),

  setApplicationStep: (step) => {
    const next = Math.max(step, 1);
    appStorage.set(APPLICATION_STEP_KEY, next);
    set({ applicationStep: next });
  },

  resetApplicationForm: () => {
    appStorage.delete(APPLICATION_STEP_KEY);
    set({ applicationStep: 1 });
  },
}));

export function getApplicationResumePath() {
  return '/application/about-you' as const;
}
