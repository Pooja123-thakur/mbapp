import { create } from 'zustand';

import type { SlotServicePackageId } from '@/features/slots/constants/slotServicePackages';
import type {
  AppointmentSlotsTab,
  AvailableSlotItem,
} from '@/features/slots/types/appointmentSlots';
import { appStorage } from '@/lib/mmkv';

const SLOT_BOOKING_ACTIVE_KEY = 'slots.booking.active';
const SLOT_BOOKING_SLOT_KEY = 'slots.booking.selectedSlot';
const SLOT_BOOKING_PACKAGE_KEY = 'slots.booking.selectedPackage';
const SLOT_BOOKING_TRAVEL_DOCS_KEY = 'slots.booking.wantsTravelDocumentation';
const SLOT_BOOKING_PAID_AT_KEY = 'slots.booking.paidAt';
const SLOT_BOOKING_INITIAL_TAB_KEY = 'slots.booking.initialSlotsTab';

type SlotBookingStore = {
  isActive: boolean;
  selectedSlot: AvailableSlotItem | null;
  selectedPackage: SlotServicePackageId | null;
  wantsTravelDocumentation: boolean | null;
  paidAt: string | null;
  initialSlotsTab: AppointmentSlotsTab | null;
  startBooking: (slot: AvailableSlotItem) => void;
  setSelectedPackage: (packageId: SlotServicePackageId) => void;
  setWantsTravelDocumentation: (wantsTravelDocumentation: boolean) => void;
  completePayment: () => void;
  setInitialSlotsTab: (tab: AppointmentSlotsTab | null) => void;
  clearBooking: () => void;
};

function readBoolean(key: string): boolean {
  return appStorage.getBoolean(key) ?? false;
}

function readSlot(): AvailableSlotItem | null {
  const value = appStorage.getString(SLOT_BOOKING_SLOT_KEY);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as AvailableSlotItem;
  } catch {
    return null;
  }
}

function readPackage(): SlotServicePackageId | null {
  const value = appStorage.getString(SLOT_BOOKING_PACKAGE_KEY);
  if (value === 'appointment_slot' || value === 'complete_visa') {
    return value;
  }

  return null;
}

function writeSlot(slot: AvailableSlotItem | null) {
  if (!slot) {
    appStorage.delete(SLOT_BOOKING_SLOT_KEY);
    return;
  }

  appStorage.set(SLOT_BOOKING_SLOT_KEY, JSON.stringify(slot));
}

function writePackage(packageId: SlotServicePackageId | null) {
  if (!packageId) {
    appStorage.delete(SLOT_BOOKING_PACKAGE_KEY);
    return;
  }

  appStorage.set(SLOT_BOOKING_PACKAGE_KEY, packageId);
}

function readTravelDocsPreference(): boolean | null {
  if (!appStorage.contains(SLOT_BOOKING_TRAVEL_DOCS_KEY)) {
    return null;
  }

  return appStorage.getBoolean(SLOT_BOOKING_TRAVEL_DOCS_KEY) ?? null;
}

function writeTravelDocsPreference(value: boolean | null) {
  if (value == null) {
    appStorage.delete(SLOT_BOOKING_TRAVEL_DOCS_KEY);
    return;
  }

  appStorage.set(SLOT_BOOKING_TRAVEL_DOCS_KEY, value);
}

function readPaidAt(): string | null {
  return appStorage.getString(SLOT_BOOKING_PAID_AT_KEY) ?? null;
}

function writePaidAt(value: string | null) {
  if (!value) {
    appStorage.delete(SLOT_BOOKING_PAID_AT_KEY);
    return;
  }

  appStorage.set(SLOT_BOOKING_PAID_AT_KEY, value);
}

function readInitialSlotsTab(): AppointmentSlotsTab | null {
  const value = appStorage.getString(SLOT_BOOKING_INITIAL_TAB_KEY);
  if (
    value === 'available' ||
    value === 'my-booking' ||
    value === 'slot-alerts'
  ) {
    return value;
  }

  return null;
}

function writeInitialSlotsTab(tab: AppointmentSlotsTab | null) {
  if (!tab) {
    appStorage.delete(SLOT_BOOKING_INITIAL_TAB_KEY);
    return;
  }

  appStorage.set(SLOT_BOOKING_INITIAL_TAB_KEY, tab);
}

export const useSlotBookingStore = create<SlotBookingStore>((set) => ({
  isActive: readBoolean(SLOT_BOOKING_ACTIVE_KEY),
  selectedSlot: readSlot(),
  selectedPackage: readPackage(),
  wantsTravelDocumentation: readTravelDocsPreference(),
  paidAt: readPaidAt(),
  initialSlotsTab: readInitialSlotsTab(),

  startBooking: (slot) => {
    appStorage.set(SLOT_BOOKING_ACTIVE_KEY, true);
    writeSlot(slot);
    writePackage('appointment_slot');
    writeTravelDocsPreference(null);
    writePaidAt(null);
    writeInitialSlotsTab(null);
    set({
      isActive: true,
      selectedSlot: slot,
      selectedPackage: 'appointment_slot',
      wantsTravelDocumentation: null,
      paidAt: null,
      initialSlotsTab: null,
    });
  },

  setSelectedPackage: (packageId) => {
    writePackage(packageId);
    set({ selectedPackage: packageId });
  },

  setWantsTravelDocumentation: (wantsTravelDocumentation) => {
    writeTravelDocsPreference(wantsTravelDocumentation);
    set({ wantsTravelDocumentation });
  },

  completePayment: () => {
    const paidAt = new Date().toISOString();
    writePaidAt(paidAt);
    set({ paidAt });
  },

  setInitialSlotsTab: (initialSlotsTab) => {
    writeInitialSlotsTab(initialSlotsTab);
    set({ initialSlotsTab });
  },

  clearBooking: () => {
    appStorage.delete(SLOT_BOOKING_ACTIVE_KEY);
    writeSlot(null);
    writePackage(null);
    writeTravelDocsPreference(null);
    writePaidAt(null);
    set({
      isActive: false,
      selectedSlot: null,
      selectedPackage: null,
      wantsTravelDocumentation: null,
      paidAt: null,
    });
  },
}));
