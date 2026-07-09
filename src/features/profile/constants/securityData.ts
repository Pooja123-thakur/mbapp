import type { LucideIcon } from 'lucide-react-native';
import { Radar, Shield, Trash2 } from 'lucide-react-native';

export type SecurityMenuItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconBackgroundColor: string;
  iconColor?: string;
  destructive?: boolean;
};

export const SECURITY_ITEMS: SecurityMenuItem[] = [
  {
    id: 'change-password',
    title: 'Change Password',
    subtitle: 'Last Changed 3 months ago',
    icon: Radar,
    iconBackgroundColor: '#E1E9FF80',
    iconColor: '#386EFF',
  },
];

export const PRIVACY_ITEMS: SecurityMenuItem[] = [
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    subtitle: 'How we handle your documents',
    icon: Shield,
    iconBackgroundColor: '#E1E9FF80',
    iconColor: '#386EFF',
  },
  {
    id: 'delete-account',
    title: 'Delete my account',
    subtitle: 'Permanently remove your data',
    icon: Trash2,
    iconBackgroundColor: '#FFE5E580',
    iconColor: '#E74C3C',
    destructive: true,
  },
];
