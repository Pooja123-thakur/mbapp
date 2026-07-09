export type AppointmentSlotsTab = 'available' | 'my-booking' | 'slot-alerts';

export type AvailableSlotItem = {
  id: string;
  countryName: string;
  alpha2: string;
  earliestDateLabel: string;
  vacLabel: string;
};

export type BookingProgressStepKey =
  | 'payment'
  | 'document-verify'
  | 'searching'
  | 'secured'
  | 'letter';

export type BookingStatus =
  | 'searching'
  | 'secured'
  | 'document-verify'
  | 'completed';

export type MyBookingFilter = 'all' | BookingStatus;

export type BookingSlotItem = {
  id: string;
  countryName: string;
  alpha2: string;
  visaCenter: string;
  createdLabel: string;
  status: BookingStatus;
  statusLabel: string;
  currentStep: BookingProgressStepKey;
  bookingId: string;
  visaCategoryLabel: string;
  visaTypeLabel: string;
  travelDatesLabel: string;
  selectedServices: {
    id: string;
    label: string;
    statusLabel: string;
  }[];
};

export type AlertSlotItem = {
  id: string;
  countryName: string;
  alpha2: string;
  visaCenter: string;
  expiresOnLabel: string;
  notifyChannels: string;
  isActive: boolean;
  slotAvailable?: boolean;
  visaCategoryLabel: string;
  statusLabel: string;
  startedOnLabel: string;
  monitoringLabel: string;
  preferredTimeLabel: string;
  notifyViaLabel: string;
  monitoringCountryName: string;
  subscriptionPlanLabel: string;
  subscriptionPlanDescription: string;
  subscriptionPriceLabel: string;
};

export const BOOKING_PROGRESS_STEPS: {
  key: BookingProgressStepKey;
  label: string;
}[] = [
  { key: 'payment', label: 'Payment' },
  { key: 'document-verify', label: 'Document Verify' },
  { key: 'searching', label: 'Searching' },
  { key: 'secured', label: 'Secured' },
  { key: 'letter', label: 'Letter' },
];
