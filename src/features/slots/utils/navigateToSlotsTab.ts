import type { Router } from 'expo-router';

import { useSlotAlertFlowStore } from '@/features/slots/store/slotAlertFlowStore';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import type { AppointmentSlotsTab } from '@/features/slots/types/appointmentSlots';

type NavigateToSlotsTabOptions = {
  clearBooking?: boolean;
  clearAlertFlow?: boolean;
};

/**
 * Returns to the Slots tab inside the main tab navigator.
 * Uses dismissTo so we exit the root-level /slots booking stack instead of
 * conflicting with the stack route that is also named "slots".
 */
export function returnToSlotsTabScreen(router: Router) {
  router.dismissTo('/(tabs)/slots');
}

export function navigateToSlotsTab(
  router: Router,
  tab: AppointmentSlotsTab,
  options: NavigateToSlotsTabOptions = {},
) {
  useSlotBookingStore.getState().setInitialSlotsTab(tab);
  useSlotAlertFlowStore.getState().setInitialSlotsTab(tab);

  returnToSlotsTabScreen(router);

  if (options.clearBooking || options.clearAlertFlow) {
    requestAnimationFrame(() => {
      if (options.clearBooking) {
        useSlotBookingStore.getState().clearBooking();
      }
      if (options.clearAlertFlow) {
        useSlotAlertFlowStore.getState().clearFlow();
      }
    });
  }
}

export function consumePendingSlotsTab(
  onTab: (tab: AppointmentSlotsTab) => void,
) {
  const nextTab =
    useSlotAlertFlowStore.getState().initialSlotsTab ??
    useSlotBookingStore.getState().initialSlotsTab;

  if (!nextTab) {
    return;
  }

  onTab(nextTab);
  useSlotAlertFlowStore.getState().setInitialSlotsTab(null);
  useSlotBookingStore.getState().setInitialSlotsTab(null);
}
