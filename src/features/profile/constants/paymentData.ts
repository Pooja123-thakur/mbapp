export type PaymentStatus = 'paid' | 'pending';

export type RecentPayment = {
  id: string;
  countryAlpha2: string;
  visaTitle: string;
  dateLabel: string;
  amount: number;
};

export type PaymentHistoryItem = {
  id: string;
  countryAlpha2: string;
  visaTitle: string;
  invoiceNumber: string;
  dateLabel: string;
  amount: number;
  status: PaymentStatus;
  iconKind?: 'slot-alert';
};

export type PaymentSummary = {
  totalPaid: number;
  nextChargeLabel: string;
};

export const PAYMENT_SUMMARY: PaymentSummary = {
  totalPaid: 167,
  nextChargeLabel: 'none scheduled',
};

export const RECENT_PAYMENTS: RecentPayment[] = [
  {
    id: 'recent-1',
    countryAlpha2: 'ES',
    visaTitle: 'France Tourist Visa',
    dateLabel: '12 jun 2026',
    amount: 100,
  },
  {
    id: 'recent-2',
    countryAlpha2: 'CH',
    visaTitle: 'Switzerland Business Visa',
    dateLabel: '21 jun 2026',
    amount: 100,
  },
  {
    id: 'recent-3',
    countryAlpha2: 'KR',
    visaTitle: 'South Korea Tourist Visa',
    dateLabel: '20 may 2026',
    amount: 100,
  },
];

export const PAYMENT_HISTORY: PaymentHistoryItem[] = [
  {
    id: 'history-1',
    countryAlpha2: 'ES',
    visaTitle: 'France Tourist Visa',
    invoiceNumber: 'DRS-100354',
    dateLabel: '8 jun 2025',
    amount: 100,
    status: 'paid',
  },
  {
    id: 'history-2',
    countryAlpha2: 'FR',
    visaTitle: 'Italy Business Visa',
    invoiceNumber: 'FF2345T',
    dateLabel: '12 jun 2025',
    amount: 80,
    status: 'pending',
  },
  {
    id: 'history-3',
    countryAlpha2: 'ES',
    visaTitle: 'Slot Alert Subscription',
    invoiceNumber: 'FF2345T',
    dateLabel: '12 jun 2025',
    amount: 80,
    status: 'paid',
    iconKind: 'slot-alert',
  },
];
