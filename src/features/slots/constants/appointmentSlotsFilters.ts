import type { AvailableSlotItem } from '@/features/slots/types/appointmentSlots';

export type SlotVisaTypeFilter = 'tourist' | 'business' | 'student' | 'transit';
export type SlotAvailabilityFilter = 'all' | 'available' | 'no-slot';
export type SlotTimeFilter = 'anytime' | 'morning' | 'afternoon';

export type AppointmentSlotsFilters = {
  visaType: SlotVisaTypeFilter | null;
  destination: string | null;
  embassyLocation: string | null;
  availability: SlotAvailabilityFilter;
  timeSlot: SlotTimeFilter;
};

export const DEFAULT_APPOINTMENT_SLOTS_FILTERS: AppointmentSlotsFilters = {
  visaType: null,
  destination: null,
  embassyLocation: null,
  availability: 'all',
  timeSlot: 'anytime',
};

export const SLOT_VISA_TYPE_OPTIONS: {
  id: SlotVisaTypeFilter;
  label: string;
}[] = [
  { id: 'tourist', label: 'Tourist Visa' },
  { id: 'business', label: 'Business Visa' },
  { id: 'student', label: 'Student visa' },
  { id: 'transit', label: 'Transit visa' },
];

export const SLOT_AVAILABILITY_OPTIONS: {
  id: SlotAvailabilityFilter;
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'Available' },
  { id: 'no-slot', label: 'No slot' },
];

export const SLOT_TIME_OPTIONS: {
  id: SlotTimeFilter;
  label: string;
}[] = [
  { id: 'anytime', label: 'Anytime' },
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
];

export const SLOT_DESTINATION_OPTIONS = [
  'France',
  'Greece',
  'Italy',
  'Portugal',
  'South Korea',
  'Spain',
  'Switzerland',
] as const;

export const SLOT_EMBASSY_LOCATION_OPTIONS = [
  'Bangalore',
  'Chennai',
  'Delhi',
  'Hyderabad',
  'Mumbai',
  'New-York',
] as const;

function extractVacCity(vacLabel: string): string {
  return vacLabel.replace(/^VAC\s*:\s*/i, '').trim();
}

export function applyAppointmentSlotsFilters(
  slots: AvailableSlotItem[],
  filters: AppointmentSlotsFilters,
): AvailableSlotItem[] {
  return slots.filter((slot) => {
    if (filters.destination && slot.countryName !== filters.destination) {
      return false;
    }

    if (filters.embassyLocation) {
      const vacCity = extractVacCity(slot.vacLabel);
      if (vacCity.toLowerCase() !== filters.embassyLocation.toLowerCase()) {
        return false;
      }
    }

    if (filters.availability === 'available' && !slot.earliestDateLabel) {
      return false;
    }

    if (filters.availability === 'no-slot' && slot.earliestDateLabel) {
      return false;
    }

    return true;
  });
}
