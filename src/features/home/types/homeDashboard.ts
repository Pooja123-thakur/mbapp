import type { ImageSourcePropType } from 'react-native';

import type { Country } from '@/features/onboarding/types/country';

export type HomeDashboardMode = 'active_application' | 'explore_fresh';

export type HomeGreeting = {
  salutation: string;
  userName: string;
  subtitle: string;
};

export type HomeApplicationStatus = 'in_progress' | 'ready_for_review';

export type HomeActiveApplication = {
  applicationId: string;
  country: Country;
  visaTypeLabel: string;
  progressPercent: number;
  currentStep: number;
  totalSteps: number;
  actionLabel: string;
  actionTitle: string;
  estimatedMinutes: number;
  applicationStatus?: HomeApplicationStatus;
  actionDescription?: string;
};

export type HomeAlertItem = {
  id: string;
  type: 'appointment' | 'upload' | 'generic';
  scheduleLabel?: string;
  scheduleValue?: string;
  title: string;
  subtitle: string;
  location?: string;
  actionLabel?: string;
};

export type HomeServiceItem = {
  id: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  lastCheckedLabel: string;
  isActive: boolean;
};

export type HomeSchengenCountry = {
  id: string;
  name: string;
  alpha2: string;
  image: ImageSourcePropType;
};

export type HomePromoBanner = {
  title: string;
  subtitle: string;
  ctaLabel: string;
};

export type HomeDocumentReadiness = {
  appointmentLabel: string;
  documentsPreparedLabel: string;
  completePercent: number;
  remainingDocumentsCount: number;
  ctaLabel: string;
};

export type HomeDashboardContent = {
  greeting: HomeGreeting;
  promo: HomePromoBanner;
  documentReadiness: HomeDocumentReadiness;
  schengenCountries: HomeSchengenCountry[];
  alerts: HomeAlertItem[];
  services: HomeServiceItem[];
};

export type HomeDashboardResponse = {
  mode: HomeDashboardMode;
  activeApplication: HomeActiveApplication | null;
  content: HomeDashboardContent;
};
