import type { TravelServiceSelection } from '@/features/onboarding/store/visaApplicationStore';
import { scaleSlotsSize } from '@/features/slots/constants/slotsLayout';

export const APPOINTMENT_SLOT_BOOKING_PRICE = 100;
export const TRAVEL_DOCUMENTATION_PACKAGE_PRICE = 99;

export const SLOT_BOOKING_WHATS_NEXT_STEPS = [
  {
    id: 'payment',
    title: 'Payment received',
    description: 'Your booking request has been confirmed',
    status: 'done' as const,
  },
  {
    id: 'searching',
    title: 'Our team searches for the earliest appointment',
    description: 'We continuously monitor availability',
    status: 'active' as const,
  },
  {
    id: 'secured',
    title: 'Appointment secured',
    description: "We'll notify you instantly",
    status: 'pending' as const,
  },
  {
    id: 'letter',
    title: 'Download your appointment letter',
    description: 'Access from My Bookings',
    status: 'pending' as const,
  },
];

export function scaleSlotBookingFlowSize(screenWidth: number, size: number) {
  return scaleSlotsSize(screenWidth, size);
}

export function resolveSlotBookingFlowScrollPadding(screenWidth: number) {
  return scaleSlotBookingFlowSize(screenWidth, 120);
}

/** Scroll tail when payment-success footer is fixed below the content. */
export function resolveSlotBookingSuccessScrollPadding(screenWidth: number) {
  return scaleSlotBookingFlowSize(screenWidth, 16);
}

export function resolveSlotBookingFlowFooterTopPadding(screenWidth: number) {
  return scaleSlotBookingFlowSize(screenWidth, 12);
}

export function hasTravelDocumentationPackage(
  wantsTravelDocumentation: boolean | null,
  services: TravelServiceSelection,
) {
  if (!wantsTravelDocumentation) {
    return false;
  }

  return (
    services.completePackage ||
    services.flight ||
    services.hotel ||
    services.insurance ||
    services.packageDealId != null
  );
}

export function getTravelDocumentationIncludes(
  services: TravelServiceSelection,
): string[] {
  const items: string[] = [];

  if (services.completePackage || services.flight || services.packageDealId) {
    items.push('Flight Reservation');
  }

  if (
    services.completePackage ||
    services.hotel ||
    services.packageDealId?.includes('hotel')
  ) {
    items.push('Hotel Confirmation');
  }

  if (
    services.completePackage ||
    services.insurance ||
    services.packageDealId?.includes('insurance')
  ) {
    items.push('Travel Insurance');
  }

  if (items.length === 0) {
    return ['Flight Reservation', 'Hotel Confirmation', 'Travel Insurance'];
  }

  return items;
}

export function calculateSlotBookingTotal(
  wantsTravelDocumentation: boolean | null,
  services: TravelServiceSelection,
) {
  let total = APPOINTMENT_SLOT_BOOKING_PRICE;

  if (hasTravelDocumentationPackage(wantsTravelDocumentation, services)) {
    total += TRAVEL_DOCUMENTATION_PACKAGE_PRICE;
  }

  return total;
}

export function formatSlotBookingTravelDates(
  startLabel: string,
  endLabel?: string | null,
) {
  if (endLabel) {
    return `${startLabel} – ${endLabel}`;
  }

  return startLabel;
}
