import type { LucideIcon } from 'lucide-react-native';
import {
  BadgeAlert,
  BellRing,
  Headset,
  ShieldHalf,
  UsersRound,
  Wallet,
  WalletCards,
} from 'lucide-react-native';

export const PROFILE_SCREEN_BACKGROUND = '#F3F3F3';

export type ProfileApplication = {
  id: string;
  countryName: string;
  countryAlpha2: string;
  visaTypeLabel: string;
  applicationId: string;
  actionLabel: string;
  actionTitle: string;
  estimatedMinutes: number;
  progressPercent: number;
  currentStep: number;
  totalSteps: number;
  ctaLabel: string;
};

export type ProfileMenuItem = {
  id: string;
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  iconBackgroundColor: string;
  /** When `toggle`, row shows a switch instead of a navigation chevron. */
  kind?: 'link' | 'toggle';
};

export type ProfileMenuSection = {
  id: string;
  title: string;
  items: ProfileMenuItem[];
};

export const PROFILE_USER = {
  name: 'Jane Cooper',
  email: 'Jane.Cooper12@gmail.com',
  nationalityLabel: 'Indian',
  nationalityAlpha2: 'IN',
  avatar: require('../../../../assets/home/dashboard-avatar.png'),
};

export const PROFILE_APPLICATIONS: ProfileApplication[] = [
  {
    id: 'spain-visa',
    countryName: 'Spain',
    countryAlpha2: 'ES',
    visaTypeLabel: 'Schengen Visa',
    applicationId: 'FR-245891',
    actionLabel: 'New Action',
    actionTitle: 'About You',
    estimatedMinutes: 3,
    progressPercent: 14,
    currentStep: 1,
    totalSteps: 7,
    ctaLabel: 'View my documents',
  },
];

export const PROFILE_MENU_SECTIONS: ProfileMenuSection[] = [
  {
    id: 'account',
    title: 'Account',
    items: [
      {
        id: 'payment',
        title: 'Payment and Invoice',
        subtitle: 'View Payment and invoice',
        icon: WalletCards,
        iconBackgroundColor: '#386EFF',
      },
      {
        id: 'wallet',
        title: 'My wallet',
        subtitle: 'View your saved document',
        icon: Wallet,
        iconBackgroundColor: '#386EFF',
      },
      {
        id: 'travellers',
        title: 'Saved Travellers',
        subtitle: 'Manage your travellers',
        icon: UsersRound,
        iconBackgroundColor: '#386EFF',
      },
    ],
  },
  {
    id: 'preferences',
    title: 'Preferences',
    items: [
      {
        id: 'notifications',
        title: 'Notification',
        subtitle: 'Get updates on your application, documents & appointments',
        icon: BellRing,
        iconBackgroundColor: '#F2994A',
        kind: 'toggle',
      },
      {
        id: 'security',
        title: 'Security & Privacy',
        icon: ShieldHalf,
        iconBackgroundColor: '#27AE60',
      },
    ],
  },
  {
    id: 'support',
    title: 'Support',
    items: [
      {
        id: 'help',
        title: 'Help & Support',
        icon: Headset,
        iconBackgroundColor: '#EB5BA5',
      },
      {
        id: 'about',
        title: 'About Schengen Visa',
        icon: BadgeAlert,
        iconBackgroundColor: '#386EFF',
      },
    ],
  },
];
