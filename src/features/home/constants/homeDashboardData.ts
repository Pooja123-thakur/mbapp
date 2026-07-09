import type {
  HomeDashboardContent,
  HomeGreeting,
} from '@/features/home/types/homeDashboard';
import { resolveDestinationImage } from '@/features/onboarding/constants/visaDestinationImages';

/** Static dashboard content — replace via `fetchHomeDashboard` when API is ready. */
export const STATIC_HOME_DASHBOARD_CONTENT: HomeDashboardContent = {
  greeting: {
    salutation: 'Good Morning',
    userName: 'Priya',
    subtitle: 'Lets get your visa sorted',
  },
  promo: {
    title: 'Need Help with Travel Documents ?',
    subtitle: 'Get Visa-compliant documents hassle free',
    ctaLabel: 'Explore Services',
  },
  documentReadiness: {
    appointmentLabel: 'Appointment in 7 Days',
    documentsPreparedLabel: '11 of 14 documents prepared',
    completePercent: 98,
    remainingDocumentsCount: 3,
    ctaLabel: 'Review Checklist',
  },
  schengenCountries: [
    {
      id: 'france',
      name: 'France',
      alpha2: 'FR',
      image: resolveDestinationImage('france'),
    },
    {
      id: 'germany',
      name: 'Germany',
      alpha2: 'DE',
      image: resolveDestinationImage('germany'),
    },
    {
      id: 'norway',
      name: 'Norway',
      alpha2: 'NO',
      image: resolveDestinationImage('norway'),
    },
  ],
  alerts: [
    {
      id: 'appointment',
      type: 'appointment',
      scheduleLabel: 'Tomorrow',
      scheduleValue: '12/06/2026 - 10:30 AM',
      title: 'Appointment Tomorrow',
      subtitle: '12 Jun 2026 · 10:30 AM',
      location: 'Madrid Visa Application Center',
    },
    {
      id: 'passport-upload',
      type: 'upload',
      title: 'Passport Upload Required',
      subtitle: 'Please upload your passport before final submission.',
      actionLabel: 'Upload',
    },
  ],
  services: [
    {
      id: 'slot-alert',
      title: 'Slot Alert Active',
      subtitle: "We're monitoring Spain appointment slots",
      statusLabel: 'Active',
      lastCheckedLabel: 'Last checked: 2 mins ago',
      isActive: true,
    },
  ],
};

export const STATIC_EXPLORE_HOME_GREETING: HomeGreeting = {
  salutation: 'Good Morning',
  userName: 'Priya',
  subtitle: 'Discover where you can travel next',
};

export const DEFAULT_APPLICATION_PROGRESS = {
  progressPercent: 14,
  currentStep: 1,
  totalSteps: 7,
  actionLabel: 'New Action',
  actionTitle: 'About You',
  estimatedMinutes: 3,
} as const;
