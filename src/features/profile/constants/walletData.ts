import type { LucideIcon } from 'lucide-react-native';
import { ClipboardList } from 'lucide-react-native';

export type WalletDocumentItem = {
  id: string;
  title: string;
  icon: LucideIcon;
};

export type WalletSummary = {
  passportLabel: string;
  maskedPassportNumber: string;
  nextChargeLabel: string;
};

export const WALLET_SUMMARY: WalletSummary = {
  passportLabel: 'Passport',
  maskedPassportNumber: '.... ... 4567',
  nextChargeLabel: 'none scheduled',
};

export const WALLET_DOCUMENTS: WalletDocumentItem[] = [
  {
    id: 'aadhaar',
    title: 'Aadhaar Card',
    icon: ClipboardList,
  },
  {
    id: 'pan',
    title: 'Pan Card',
    icon: ClipboardList,
  },
];
