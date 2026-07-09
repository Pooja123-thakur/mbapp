import type { Ionicons } from '@expo/vector-icons';

export type DocumentsTabId = 'for-you' | 'prepared' | 'completed';

export type PreparedSubTabId = 'visa-assistance' | 'travel-documents';

export type DocumentCardVariant =
  | 'upload'
  | 'captured'
  | 'ready'
  | 'prepared-choice';

export type DocumentStatus =
  | 'missing'
  | 'required'
  | 'ready'
  | 'generating'
  | 'optional';

export type ForYouSectionId = 'required' | 'captured' | 'optional';

export type CapturedDetailField = {
  label: string;
  value: string;
};

export type ForYouDocumentItem = {
  id: string;
  section: ForYouSectionId;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  status: DocumentStatus;
  variant: 'upload' | 'captured';
  acceptedHint?: string;
  acceptedMoreLabel?: string;
  acceptedMoreDocuments?: string[];
  capturedDetails?: CapturedDetailField[];
};

export type PreparedDocumentItem = {
  id: string;
  group?: 'visa-assistance' | 'travel';
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  status: DocumentStatus;
  variant: 'ready' | 'prepared-choice';
  generatingMessage?: string;
  estimatedTime?: string;
  infoMessage?: string;
  defaultChoice?: 'prepare' | 'upload';
};

export type CompletedDocumentItem = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
};

export type TravelDocumentDetail = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
};

export type TravelPreparedDocumentItem = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  details: TravelDocumentDetail[];
};

export const DOCUMENTS_READINESS = {
  scorePercent: 24,
  uploadedCount: 5,
  totalCount: 21,
  requiredMissing: 4,
  approved: 2,
  inReview: 3,
  missing: 16,
} as const;

export const FOR_YOU_DOCUMENTS: ForYouDocumentItem[] = [
  {
    id: 'passport-copy',
    section: 'required',
    icon: 'document-text-outline',
    iconBg: '#FEECEC',
    iconColor: '#E74C3C',
    title: 'Passport Copy',
    description:
      'Colour scan of biographical data page. Must be valid for 6+ months.',
    status: 'missing',
    variant: 'upload',
  },
  {
    id: 'residence-proof',
    section: 'required',
    icon: 'home-outline',
    iconBg: '#FEECEC',
    iconColor: '#E74C3C',
    title: 'Residence Proof',
    description:
      'Document confirming your current address and legal residence status.',
    status: 'missing',
    variant: 'upload',
    acceptedHint: 'Accepted: Green card, Driver license',
    acceptedMoreLabel: '3+ more',
    acceptedMoreDocuments: [
      'Utility bill (last 3 months)',
      'Lease agreement',
      'National ID card',
    ],
  },
  {
    id: 'bank-statement',
    section: 'required',
    icon: 'card-outline',
    iconBg: '#FEECEC',
    iconColor: '#E74C3C',
    title: 'Bank Statement',
    description:
      'Recent bank statement showing sufficient funds for your trip.',
    status: 'missing',
    variant: 'upload',
  },
  {
    id: 'employment-letter',
    section: 'required',
    icon: 'briefcase-outline',
    iconBg: '#FEECEC',
    iconColor: '#E74C3C',
    title: 'Employment Letter',
    description:
      'Letter from employer confirming your role, salary, and leave approval.',
    status: 'missing',
    variant: 'upload',
  },
  {
    id: 'contact-info',
    section: 'captured',
    icon: 'call-outline',
    iconBg: '#E8F8EF',
    iconColor: '#22A06B',
    title: 'Contact information',
    description: 'Captured automatically from your application details.',
    status: 'ready',
    variant: 'captured',
    capturedDetails: [
      { label: 'Phone', value: '+1 (415) 555-0192' },
      { label: 'Email', value: 'alex.martin@email.com' },
      {
        label: 'Address',
        value: '142 Market St, San Francisco, CA 94102',
      },
    ],
  },
  {
    id: 'employment-info',
    section: 'captured',
    icon: 'briefcase-outline',
    iconBg: '#E8F8EF',
    iconColor: '#22A06B',
    title: 'Employment Information',
    description: 'Captured automatically from your application details.',
    status: 'ready',
    variant: 'captured',
    capturedDetails: [
      { label: 'Employer', value: 'Acme Technologies Inc.' },
      {
        label: 'Employer Address',
        value: '350 Fifth Ave, New York, NY 10118',
      },
    ],
  },
  {
    id: 'travel-details',
    section: 'captured',
    icon: 'location-outline',
    iconBg: '#E8F8EF',
    iconColor: '#22A06B',
    title: 'Travel Details',
    description: 'Captured automatically from your application details.',
    status: 'ready',
    variant: 'captured',
    capturedDetails: [
      { label: 'Travel Start', value: '14 Jul 2026' },
      { label: 'Return Date', value: '28 Jul 2026' },
      { label: 'Destinations', value: 'France, Italy, Spain' },
    ],
  },
  {
    id: 'previous-visa',
    section: 'optional',
    icon: 'globe-outline',
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Previous Schengen Visa',
    description:
      'Upload a prior Schengen visa copy to strengthen your application.',
    status: 'optional',
    variant: 'upload',
  },
];

export const PREPARED_DOCUMENTS: PreparedDocumentItem[] = [
  {
    id: 'appointment-letter',
    group: 'visa-assistance',
    icon: 'sparkles-outline',
    iconBg: '#E8F8EF',
    iconColor: '#386EFF',
    title: 'Visa Appointment Letter',
    description:
      'Colour scan of biographical data page. Must be valid for 6+ months.',
    status: 'ready',
    variant: 'ready',
  },
  {
    id: 'visa-form',
    group: 'visa-assistance',
    icon: 'sparkles-outline',
    iconBg: '#E8F8EF',
    iconColor: '#386EFF',
    title: 'Complete Visa Form',
    description:
      'Pre-filled Schengen visa application form prepared by our team.',
    status: 'ready',
    variant: 'ready',
  },
  {
    id: 'cover-letter',
    group: 'visa-assistance',
    icon: 'document-text-outline',
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Cover letter',
    description: 'Personalised cover letter aligned to your travel purpose.',
    status: 'required',
    variant: 'prepared-choice',
    defaultChoice: 'prepare',
    infoMessage:
      'We will create a visa-compliant cover letter aligned to your travel purpose.',
    estimatedTime: 'Estimated time 1-2 hour',
  },
  {
    id: 'sponsorship-letter',
    group: 'visa-assistance',
    icon: 'document-text-outline',
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Sponsorship Letter',
    description: 'Only required for sponsored travel — not applicable here.',
    status: 'generating',
    variant: 'prepared-choice',
    generatingMessage:
      'Drafting personalized cover letter for your visa application.',
    estimatedTime: 'Estimated time 1-2 hour',
    defaultChoice: 'prepare',
  },
  {
    id: 'itinerary',
    group: 'visa-assistance',
    icon: 'location-outline',
    iconBg: '#FFF4E8',
    iconColor: '#E67E22',
    title: 'Day-by-Day Travel Itinerary',
    description:
      'Detailed itinerary matching your appointment and travel dates.',
    status: 'generating',
    variant: 'prepared-choice',
    infoMessage:
      'We will prepare a detailed itinerary based on your travel dates.',
    defaultChoice: 'prepare',
  },
  {
    id: 'flight-reservation',
    group: 'visa-assistance',
    icon: 'airplane-outline',
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Flight Reservation',
    description: 'Embassy-ready flight itinerary matching your travel dates.',
    status: 'generating',
    variant: 'prepared-choice',
    infoMessage:
      'We will create a visa-compliant flight reservation matching your travel dates.',
    defaultChoice: 'prepare',
  },
];

export const TRAVEL_PREPARED_DOCUMENTS: TravelPreparedDocumentItem[] = [
  {
    id: 'travel-flight',
    icon: 'airplane-outline',
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Flight Reservation',
    description: 'Verified flight reservation for your visa application.',
    details: [
      {
        icon: 'airplane-outline',
        label: 'Departure',
        value: 'Hyderabad → Rome',
      },
      {
        icon: 'calendar-outline',
        label: 'Travel Dates',
        value: '14 Jul 2026',
      },
    ],
  },
  {
    id: 'travel-hotel',
    icon: 'business-outline',
    iconBg: '#FFF4E8',
    iconColor: '#E67E22',
    title: 'Hotel Confirmation',
    description:
      'Verified hotel reservation accepted for your Schengen visa application.',
    details: [
      {
        icon: 'location-outline',
        label: 'City',
        value: 'Rome',
      },
      {
        icon: 'calendar-outline',
        label: 'Stay',
        value: '18 Jul – 28 Jul 2026',
      },
    ],
  },
  {
    id: 'travel-insurance',
    icon: 'shield-checkmark-outline',
    iconBg: '#E8F8EF',
    iconColor: '#22A06B',
    title: 'Travel Insurance',
    description:
      'Schengen-compliant travel insurance covering your travel dates.',
    details: [
      {
        icon: 'cash-outline',
        label: 'Coverage',
        value: '€30,000',
      },
      {
        icon: 'time-outline',
        label: 'Valid upto',
        value: '28 Jul 2026',
      },
    ],
  },
];

export const COMPLETED_DOCUMENTS: CompletedDocumentItem[] = [
  {
    id: 'completed-appointment',
    icon: 'sparkles-outline',
    iconBg: '#E8F8EF',
    iconColor: '#386EFF',
    title: 'Visa Appointment Letter',
    description:
      'Colour scan of biographical data page. Must be valid for 6+ months.',
  },
  {
    id: 'completed-form',
    icon: 'document-text-outline',
    iconBg: '#E8F8EF',
    iconColor: '#386EFF',
    title: 'Visa Application Form',
    description: 'Prepared by our team · 12 Jun 2026',
  },
  {
    id: 'completed-hotel',
    icon: 'home-outline',
    iconBg: '#E8F8EF',
    iconColor: '#386EFF',
    title: 'Hotel Reservation',
    description: 'Prepared by our team · 12 Jun 2026',
  },
  {
    id: 'completed-cover',
    icon: 'document-text-outline',
    iconBg: '#E8F8EF',
    iconColor: '#386EFF',
    title: 'Cover Letter',
    description: 'Prepared by our team · 12 Jun 2026',
  },
  {
    id: 'completed-insurance',
    icon: 'shield-checkmark-outline',
    iconBg: '#E8F8EF',
    iconColor: '#386EFF',
    title: 'Travel Insurance',
    description: 'Prepared by our team · 12 Jun 2026',
  },
];

export const FOR_YOU_SECTION_LABELS: Record<
  ForYouSectionId,
  { title: string; getCount: (items: ForYouDocumentItem[]) => number }
> = {
  required: {
    title: 'Required',
    getCount: (items) =>
      items.filter((item) => item.section === 'required').length,
  },
  captured: {
    title: 'Captured From Application',
    getCount: (items) =>
      items.filter((item) => item.section === 'captured').length,
  },
  optional: {
    title: 'Optional',
    getCount: (items) =>
      items.filter((item) => item.section === 'optional').length,
  },
};

export const PREPARED_SUB_TAB_OPTIONS = [
  {
    id: 'visa-assistance' as const,
    label: 'Visa Assistance',
    count: PREPARED_DOCUMENTS.filter((item) => item.group === 'visa-assistance')
      .length,
  },
  {
    id: 'travel-documents' as const,
    label: 'Travel Documents',
    count: TRAVEL_PREPARED_DOCUMENTS.length,
  },
] as const;

export const DOCUMENTS_TAB_OPTIONS = [
  {
    id: 'for-you' as const,
    label: 'For You',
    count: FOR_YOU_DOCUMENTS.filter((item) => item.section === 'required')
      .length,
  },
  {
    id: 'prepared' as const,
    label: 'Prepared By Us',
    count: PREPARED_DOCUMENTS.length + TRAVEL_PREPARED_DOCUMENTS.length,
  },
  {
    id: 'completed' as const,
    label: 'Completed',
    count: COMPLETED_DOCUMENTS.length,
  },
] as const;
