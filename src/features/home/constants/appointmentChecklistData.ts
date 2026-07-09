import type { AppointmentChecklistContent } from '@/features/home/types/appointmentChecklist';

export const APPOINTMENT_CHECKLIST_CONTENT: AppointmentChecklistContent = {
  appointmentDaysLabel: 'Your appointment is in 7 days',
  readyPercent: 85,
  statusTitle: 'Almost Ready!',
  documentsPreparedLabel: '11 of 14 documents prepared',
  progressBadgeLabel: 'Good progress',
  appointmentDate: 'May 20, 2025',
  appointmentTime: '10:30 AM',
  visaCenterName: 'VFS Global, New York',
  visaCenterLocation: 'USA',
  preparedDocuments: [
    {
      id: 'flight-itinerary',
      title: 'Flight Itinerary',
      icon: 'travel-flight',
    },
    { id: 'hotel-reservation', title: 'Hotel Reservation', icon: 'hotel' },
    {
      id: 'travel-insurance',
      title: 'Travel Medical Insurance',
      icon: 'travel-insurance',
    },
    {
      id: 'appointment-letter',
      title: 'Visa Appointment Letter',
      icon: 'visa-document',
    },
    {
      id: 'cover-letter',
      title: 'Cover Letter for Visa',
      icon: 'cover-letter-email',
    },
  ],
  bringDocuments: [
    {
      id: 'original-passport',
      title: 'Original Passport',
      badge: 'Original',
      initiallyChecked: true,
    },
    {
      id: 'original-green-card',
      title: 'Original Green Card',
      badge: 'Original',
      initiallyChecked: true,
    },
    {
      id: 'passport-copies',
      title: 'Passport Photocopies (2 copies)',
      badge: 'Copies',
    },
    {
      id: 'green-card-copies',
      title: 'Green Card Photocopies (2 copies)',
      badge: 'Copies',
    },
    { id: 'bank-statements', title: 'Bank Statements (last 3 months)' },
    { id: 'tax-return', title: 'Most Recent Tax Return (if available)' },
    { id: 'passport-photos', title: '2 Passport-Size Photographs' },
    { id: 'employment-letter', title: 'Employment Verification Letter' },
    { id: 'pay-stubs', title: 'Pay Stubs (last 3 months)' },
  ],
  whyChecklistTitle: 'Why This Checklist?',
  whyChecklistDescription:
    'Having all the required documents increases your chances of a smooth visa interview.',
};
