import { create } from 'zustand';

type ProfilePreferencesStore = {
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
};

export const useProfilePreferencesStore = create<ProfilePreferencesStore>(
  (set) => ({
    notificationsEnabled: false,
    setNotificationsEnabled: (enabled) =>
      set({ notificationsEnabled: enabled }),
  }),
);
