import { create } from 'zustand';

import type { AppointmentTiming } from '@/features/onboarding/constants/appointmentCities';
import type {
  SlotAlertFlowContext,
  SlotAlertPlanId,
} from '@/features/slots/constants/slotAlertFlow';
import type { AppointmentSlotsTab } from '@/features/slots/types/appointmentSlots';

type SlotAlertFlowStore = {
  context: SlotAlertFlowContext | null;
  preferredTiming: AppointmentTiming;
  emailAlerts: boolean;
  pushAlerts: boolean;
  selectedPlanId: SlotAlertPlanId;
  startedAt: string | null;
  initialSlotsTab: AppointmentSlotsTab | null;
  startFlow: (context: SlotAlertFlowContext) => void;
  setPreferredTiming: (timing: AppointmentTiming) => void;
  setEmailAlerts: (enabled: boolean) => void;
  setPushAlerts: (enabled: boolean) => void;
  setSelectedPlanId: (planId: SlotAlertPlanId) => void;
  completePayment: () => void;
  setInitialSlotsTab: (tab: AppointmentSlotsTab | null) => void;
  clearFlow: () => void;
};

const initialState = {
  context: null as SlotAlertFlowContext | null,
  preferredTiming: 'afternoon' as AppointmentTiming,
  emailAlerts: true,
  pushAlerts: false,
  selectedPlanId: '3-month' as SlotAlertPlanId,
  startedAt: null as string | null,
  initialSlotsTab: null as AppointmentSlotsTab | null,
};

export const useSlotAlertFlowStore = create<SlotAlertFlowStore>((set) => ({
  ...initialState,

  startFlow: (context) => {
    set({
      ...initialState,
      context,
      preferredTiming: 'afternoon',
      emailAlerts: true,
      pushAlerts: false,
      selectedPlanId: '3-month',
    });
  },

  setPreferredTiming: (preferredTiming) => set({ preferredTiming }),
  setEmailAlerts: (emailAlerts) => set({ emailAlerts }),
  setPushAlerts: (pushAlerts) => set({ pushAlerts }),
  setSelectedPlanId: (selectedPlanId) => set({ selectedPlanId }),
  completePayment: () => set({ startedAt: new Date().toISOString() }),
  setInitialSlotsTab: (initialSlotsTab) => set({ initialSlotsTab }),
  clearFlow: () => set({ ...initialState }),
}));
