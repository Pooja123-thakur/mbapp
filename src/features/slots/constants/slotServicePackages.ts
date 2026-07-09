export const SLOT_BOOKING_TOTAL_STEPS = 5;

export type SlotServicePackageId = 'appointment_slot' | 'complete_visa';

export type SlotServiceFeature = {
  label: string;
  highlight?: string;
};

export type SlotServicePackage = {
  id: SlotServicePackageId;
  title: string;
  price: number;
  description: string;
  bannerText: string;
  ctaLabel: string;
  features: SlotServiceFeature[];
};

export const SLOT_SERVICE_PACKAGES: SlotServicePackage[] = [
  {
    id: 'appointment_slot',
    title: 'Appointment Slot Booking',
    price: 100,
    description: "We'll Secure an appointment slot for you",
    bannerText: 'Start your Appointment booking →',
    ctaLabel: 'Book my Slot',
    features: [
      { label: 'Instant Appointment Booking' },
      { label: 'Secure Reservation' },
      {
        label: 'Visa Application Form Completion',
        highlight: '(where required for appointment booking)',
      },
      { label: 'Appointment Confirmation Email' },
      { label: 'Appointment Details & Confirmation Rec' },
      { label: 'Simple prompt editor' },
      { label: 'Dedicated Customer Support' },
    ],
  },
  {
    id: 'complete_visa',
    title: 'Complete Visa Assistance',
    price: 170,
    description: 'Everything in slot booking plus end-to-end visa assistance.',
    bannerText: 'Start your Visa Application →',
    ctaLabel: 'Start My Visa Application',
    features: [
      { label: 'includes appointment fee' },
      { label: 'Our processing fee' },
      { label: 'additional documents cover letter,...' },
      { label: 'Appointment Confirmation Email' },
      { label: 'Expert support' },
    ],
  },
];

export function getSlotServicePackage(id: SlotServicePackageId) {
  return (
    SLOT_SERVICE_PACKAGES.find((pkg) => pkg.id === id) ??
    SLOT_SERVICE_PACKAGES[0]
  );
}
