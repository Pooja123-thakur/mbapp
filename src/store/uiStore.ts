import { create } from 'zustand';

type UIStore = {
  appReady: boolean;
  setAppReady: (ready: boolean) => void;
};

export const useUIStore = create<UIStore>((set) => ({
  appReady: false,
  setAppReady: (ready) => set({ appReady: ready }),
}));
