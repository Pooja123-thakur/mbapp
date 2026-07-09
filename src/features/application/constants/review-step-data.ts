import type { Ionicons } from '@expo/vector-icons';

export const REVIEW_READINESS = {
  percent: 85,
  issueCount: 2,
  completeCount: 5,
} as const;

export type ReviewIssueItem = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  description: string;
  actionLabel: string;
  actionVariant: 'upload' | 'complete';
};

export type ReviewReadyItem = {
  id: string;
  title: string;
  subtitle: string;
};

export type ReviewSummaryField = {
  label: string;
  value: string;
};

export type ReviewSummarySection = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  fieldCount: number;
  status: 'complete' | 'missing';
  fields: ReviewSummaryField[];
};

export const REVIEW_ISSUES: ReviewIssueItem[] = [
  {
    id: 'documents',
    icon: 'warning-outline',
    iconColor: '#E74C3C',
    title: 'Documents',
    description:
      'Residence Proof and Visa Photograph are missing. Upload before submission.',
    actionLabel: 'Upload',
    actionVariant: 'upload',
  },
  {
    id: 'additional-info',
    icon: 'warning-outline',
    iconColor: '#E67E22',
    title: 'Additional Information',
    description:
      'Emergency contact and medical condition details are required.',
    actionLabel: 'Complete →',
    actionVariant: 'complete',
  },
];

export const REVIEW_READY_ITEMS: ReviewReadyItem[] = [
  {
    id: 'passport',
    title: 'Passport Copy',
    subtitle: 'Uploaded · Under Review',
  },
  {
    id: 'travel-plan',
    title: 'Travel Plan',
    subtitle: 'Completed · 10 Jun 2026',
  },
  {
    id: 'accommodation',
    title: 'Accommodation',
    subtitle: 'Completed · 11 Jun 2026',
  },
  {
    id: 'employment',
    title: 'Employment & Funding',
    subtitle: 'Verified · 08 Jun 2026',
  },
  {
    id: 'financial',
    title: 'Financial Information',
    subtitle: 'Completed · 09 Jun 2026',
  },
];

export const REVIEW_SUMMARY_SECTIONS: ReviewSummarySection[] = [
  {
    id: 'personal',
    icon: 'person-outline',
    title: 'Personal Information',
    fieldCount: 6,
    status: 'complete',
    fields: [
      { label: 'First Name', value: 'Alexander' },
      { label: 'Last Name', value: 'Martin' },
      { label: 'Date of Birth', value: '14 Mar 1990' },
      { label: 'Nationality', value: 'American' },
      { label: 'Marital Status', value: 'Single' },
      { label: 'Occupation', value: 'Software Engineer' },
    ],
  },
  {
    id: 'financial',
    icon: 'card-outline',
    title: 'Financial Information',
    fieldCount: 3,
    status: 'complete',
    fields: [
      { label: 'Funding Source', value: 'Self' },
      { label: 'Monthly Income', value: '€4,500' },
      { label: 'Bank Balance', value: '€12,400' },
    ],
  },
  {
    id: 'employment',
    icon: 'briefcase-outline',
    title: 'Employment & Funding',
    fieldCount: 4,
    status: 'complete',
    fields: [
      { label: 'Occupation', value: 'Software Engineer' },
      { label: 'Employer', value: 'Tech Solutions GmbH' },
      { label: 'Employment Status', value: 'Employed' },
      { label: 'Trip Funding', value: 'Self' },
    ],
  },
  {
    id: 'travel',
    icon: 'globe-outline',
    title: 'Travel Plan',
    fieldCount: 6,
    status: 'complete',
    fields: [
      { label: 'Destination', value: 'France' },
      { label: 'Entry Date', value: '14 Jul 2026' },
      { label: 'Exit Date', value: '28 Jul 2026' },
      { label: 'Purpose', value: 'Tourism' },
      { label: 'First Entry', value: 'France' },
      { label: 'Other Countries', value: 'Italy, Spain' },
    ],
  },
  {
    id: 'documents',
    icon: 'document-text-outline',
    title: 'Documents',
    fieldCount: 5,
    status: 'missing',
    fields: [
      { label: 'Passport Copy', value: 'Uploaded' },
      { label: 'Residence Proof', value: 'Missing' },
      { label: 'Bank Statement', value: 'Uploaded' },
      { label: 'Employment Letter', value: 'Uploaded' },
      { label: 'Visa Photograph', value: 'Missing' },
    ],
  },
  {
    id: 'accommodation',
    icon: 'home-outline',
    title: 'Accommodation Info',
    fieldCount: 4,
    status: 'complete',
    fields: [
      { label: 'Type', value: 'Hotel' },
      { label: 'Hotel Name', value: 'Hotel Le Marais' },
      { label: 'City', value: 'Paris' },
      { label: 'Country', value: 'France' },
    ],
  },
  {
    id: 'additional',
    icon: 'book-outline',
    title: 'Additional Information',
    fieldCount: 4,
    status: 'missing',
    fields: [
      { label: 'Emergency Contact', value: 'Missing' },
      { label: 'Medical Conditions', value: 'Missing' },
      { label: 'Travel Notes', value: 'Completed' },
      { label: 'Stay Project', value: 'Optional' },
    ],
  },
];
