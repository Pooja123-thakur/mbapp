import type { SlotAlertFlowContext } from '@/features/slots/constants/slotAlertFlow';
import type {
  AlertSlotItem,
  AppointmentSlotsTab,
  AvailableSlotItem,
  BookingSlotItem,
  MyBookingFilter,
} from '@/features/slots/types/appointmentSlots';

export const APPOINTMENT_SLOTS_TABS: {
  id: AppointmentSlotsTab;
  label: string;
  count: number;
}[] = [
  { id: 'available', label: 'Available', count: 4 },
  { id: 'my-booking', label: 'My Booking', count: 3 },
  { id: 'slot-alerts', label: 'Slot Alerts', count: 5 },
];

export const MY_BOOKING_FILTERS: {
  id: MyBookingFilter;
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'searching', label: 'Searching' },
  { id: 'secured', label: 'Secured' },
  { id: 'completed', label: 'Completed' },
];

export const SLOT_ALERTS_STATS = {
  activeAlerts: 5,
  lastCheckedLabel: '2m/ago',
  monitoringLabel: '24/7',
};

/** Max available cards shown on the Available tab home section. */
export const AVAILABLE_TAB_PREVIEW_COUNT = 4;

/** Alert cards previewed below available slots on the Available tab. */
export const AVAILABLE_TAB_ALERT_PREVIEW_COUNT = 4;

export const AVAILABLE_SLOTS: AvailableSlotItem[] = [
  {
    id: 'italy',
    countryName: 'Italy',
    alpha2: 'IT',
    earliestDateLabel: '14 June 2026',
    vacLabel: 'VAC : New-York',
  },
  {
    id: 'south-korea',
    countryName: 'South Korea',
    alpha2: 'KR',
    earliestDateLabel: '17 June 2026',
    vacLabel: 'VAC : New-York',
  },
  {
    id: 'france',
    countryName: 'France',
    alpha2: 'FR',
    earliestDateLabel: '20 June 2026',
    vacLabel: 'VAC : New-York',
  },
  {
    id: 'spain',
    countryName: 'Spain',
    alpha2: 'ES',
    earliestDateLabel: '22 June 2026',
    vacLabel: 'VAC : New-York',
  },
];

export const MY_BOOKING_SLOTS: BookingSlotItem[] = [
  {
    id: 'italy-booking',
    countryName: 'Italy',
    alpha2: 'IT',
    visaCenter: 'Bangalore',
    createdLabel: 'Created 2 hour ago',
    status: 'secured',
    statusLabel: 'Secured',
    currentStep: 'secured',
    bookingId: 'SW1234578',
    visaCategoryLabel: 'Schengen Visa',
    visaTypeLabel: 'Schengen Visa (E-visa)',
    travelDatesLabel: '12 jun 2025 - 25 jun 2025',
    selectedServices: [
      { id: 'slot-booking', label: 'Slot Booking', statusLabel: 'Included' },
    ],
  },
  {
    id: 'spain-booking',
    countryName: 'Spain',
    alpha2: 'ES',
    visaCenter: 'Hyderabad',
    createdLabel: 'Created :10 jan-2025',
    status: 'searching',
    statusLabel: 'Searching',
    currentStep: 'searching',
    bookingId: 'SW1234579',
    visaCategoryLabel: 'Schengen Visa',
    visaTypeLabel: 'Schengen Visa (E-visa)',
    travelDatesLabel: '18 jan 2025 - 28 jan 2025',
    selectedServices: [
      { id: 'slot-booking', label: 'Slot Booking', statusLabel: 'Included' },
    ],
  },
  {
    id: 'switzerland-booking',
    countryName: 'Switzerland',
    alpha2: 'CH',
    visaCenter: 'Delhi',
    createdLabel: 'Created 2 hour ago',
    status: 'document-verify',
    statusLabel: 'Document Verify',
    currentStep: 'document-verify',
    bookingId: 'SW1234580',
    visaCategoryLabel: 'Schengen Visa',
    visaTypeLabel: 'Schengen Visa (E-visa)',
    travelDatesLabel: '05 feb 2025 - 15 feb 2025',
    selectedServices: [
      { id: 'slot-booking', label: 'Slot Booking', statusLabel: 'Included' },
    ],
  },
];

export function getBookingSlotById(id: string): BookingSlotItem | undefined {
  return MY_BOOKING_SLOTS.find((booking) => booking.id === id);
}

export function getAlertSlotById(id: string): AlertSlotItem | undefined {
  return ALERT_SLOTS.find((alert) => alert.id === id);
}

export function buildSlotAlertFlowContext(
  alert: Pick<AlertSlotItem, 'id' | 'countryName' | 'alpha2' | 'visaCenter'>,
): SlotAlertFlowContext {
  return {
    alertId: alert.id,
    countryName: alert.countryName,
    alpha2: alert.alpha2,
    visaCenter: alert.visaCenter,
    vfsCenterBadgeLabel: `${alert.visaCenter} VFS Center`,
    vfsCenterTitle: `${alert.countryName} Visa Center`,
    vfsCenterSubtitle: alert.countryName,
  };
}

const ALERT_DETAIL_DEFAULTS = {
  visaCategoryLabel: 'Schengen Visa',
  statusLabel: 'Active',
  monitoringLabel: '24/7',
  preferredTimeLabel: 'Afternoon (After 12 pm)',
  subscriptionPlanLabel: '3 month plan',
  subscriptionPlanDescription: '90 days monitoring',
  subscriptionPriceLabel: '$15',
} as const;

export const ALERT_SLOTS: AlertSlotItem[] = [
  {
    id: 'italy-alert',
    countryName: 'Italy',
    alpha2: 'IT',
    visaCenter: 'Delhi',
    expiresOnLabel: '28 july 2025',
    notifyChannels: 'WhatsApp, Sms, Email',
    isActive: true,
    visaCategoryLabel: ALERT_DETAIL_DEFAULTS.visaCategoryLabel,
    statusLabel: ALERT_DETAIL_DEFAULTS.statusLabel,
    startedOnLabel: '28 may 2025',
    monitoringLabel: ALERT_DETAIL_DEFAULTS.monitoringLabel,
    preferredTimeLabel: ALERT_DETAIL_DEFAULTS.preferredTimeLabel,
    notifyViaLabel: 'Whatsapp, Push Notification',
    monitoringCountryName: 'Italy',
    subscriptionPlanLabel: ALERT_DETAIL_DEFAULTS.subscriptionPlanLabel,
    subscriptionPlanDescription:
      ALERT_DETAIL_DEFAULTS.subscriptionPlanDescription,
    subscriptionPriceLabel: ALERT_DETAIL_DEFAULTS.subscriptionPriceLabel,
  },
  {
    id: 'south-korea-alert',
    countryName: 'South Korea',
    alpha2: 'KR',
    visaCenter: 'Hyderabad',
    expiresOnLabel: '20 Jul 2025',
    notifyChannels: 'WhatsApp, Sms, Email',
    isActive: true,
    slotAvailable: true,
    visaCategoryLabel: 'National Visa',
    statusLabel: 'Active',
    startedOnLabel: '12 Jun 2025',
    monitoringLabel: '24/7',
    preferredTimeLabel: 'Morning (Before 12 pm)',
    notifyViaLabel: 'WhatsApp, Sms, Email',
    monitoringCountryName: 'South Korea',
    subscriptionPlanLabel: '1 month plan',
    subscriptionPlanDescription: '30 days monitoring',
    subscriptionPriceLabel: '$8',
  },
  {
    id: 'switzerland-alert',
    countryName: 'Switzerland',
    alpha2: 'CH',
    visaCenter: 'Hyderabad',
    expiresOnLabel: '20 Jul 2025',
    notifyChannels: 'WhatsApp, Sms, Email',
    isActive: true,
    ...ALERT_DETAIL_DEFAULTS,
    startedOnLabel: '05 Jun 2025',
    notifyViaLabel: 'WhatsApp, Sms, Email',
    monitoringCountryName: 'Switzerland',
  },
  {
    id: 'portugal-alert',
    countryName: 'Portugal',
    alpha2: 'PT',
    visaCenter: 'Mumbai',
    expiresOnLabel: '28 Jul 2025',
    notifyChannels: 'Email, Push Notification',
    isActive: true,
    ...ALERT_DETAIL_DEFAULTS,
    startedOnLabel: '18 Jun 2025',
    notifyViaLabel: 'Email, Push Notification',
    monitoringCountryName: 'Portugal',
  },
  {
    id: 'greece-alert',
    countryName: 'Greece',
    alpha2: 'GR',
    visaCenter: 'Chennai',
    expiresOnLabel: '02 Aug 2025',
    notifyChannels: 'WhatsApp, Email',
    isActive: true,
    ...ALERT_DETAIL_DEFAULTS,
    startedOnLabel: '22 Jun 2025',
    notifyViaLabel: 'WhatsApp, Email',
    monitoringCountryName: 'Greece',
  },
];
