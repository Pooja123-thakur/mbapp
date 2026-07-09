import type { LucideIcon } from 'lucide-react-native';
import { BadgeAlert, ShieldCheck, Star } from 'lucide-react-native';

export const ABOUT_ICON_BACKGROUND = '#E1E9FF80';
export const ABOUT_ICON_COLOR = '#386EFF';

export type AboutMenuItem = {
  id: string;
  title: string;
  icon: LucideIcon;
  iconBackgroundColor: string;
  iconColor: string;
};

export const ABOUT_APP = {
  name: 'SCHENGEN VISA ITINERARY',
  version: '2.4.2',
};

export const ABOUT_MENU_ITEMS: AboutMenuItem[] = [
  {
    id: 'terms',
    title: 'Terms of Services',
    icon: BadgeAlert,
    iconBackgroundColor: ABOUT_ICON_BACKGROUND,
    iconColor: ABOUT_ICON_COLOR,
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    icon: ShieldCheck,
    iconBackgroundColor: ABOUT_ICON_BACKGROUND,
    iconColor: ABOUT_ICON_COLOR,
  },
  {
    id: 'rate',
    title: 'Rate the app',
    icon: Star,
    iconBackgroundColor: ABOUT_ICON_BACKGROUND,
    iconColor: ABOUT_ICON_COLOR,
  },
];
