import type { AppointmentTiming } from '@/features/onboarding/constants/appointmentCities';

export const SLOT_ALERT_FLOW_DESIGN_WIDTH = 375;

export type SlotAlertPlanId = '1-month' | '3-month' | '6-month';

export type SlotAlertFlowContext = {
  alertId: string;
  countryName: string;
  alpha2: string;
  visaCenter: string;
  vfsCenterBadgeLabel: string;
  vfsCenterTitle: string;
  vfsCenterSubtitle: string;
};

export const SLOT_ALERT_MONITORING_PLANS: {
  id: SlotAlertPlanId;
  label: string;
  description: string;
  price: number;
  popular?: boolean;
}[] = [
  {
    id: '1-month',
    label: '1 month',
    description: '30 days monitoring',
    price: 9,
  },
  {
    id: '3-month',
    label: '3 month',
    description: '90 days monitoring',
    price: 15,
    popular: true,
  },
  {
    id: '6-month',
    label: '6 months',
    description: '180 days monitoring',
    price: 20,
  },
];

export function scaleSlotAlertFlowSize(screenWidth: number, size: number) {
  const scaled = (screenWidth / SLOT_ALERT_FLOW_DESIGN_WIDTH) * size;
  return Math.round(Math.min(Math.max(scaled, size * 0.88), size * 1.12));
}

export function formatSlotAlertTimingLabel(timing: AppointmentTiming): string {
  if (timing === 'morning') {
    return 'Morning (Before 12 pm)';
  }

  if (timing === 'afternoon') {
    return 'Afternoon (After 12 pm)';
  }

  return 'Anytime';
}

export function formatSlotAlertChannels(email: boolean, push: boolean): string {
  const channels: string[] = [];

  if (email) {
    channels.push('Email');
  }

  if (push) {
    channels.push('Push Notification');
  }

  return channels.length > 0 ? channels.join(', ') : '—';
}

export function getSlotAlertPlan(planId: SlotAlertPlanId) {
  return (
    SLOT_ALERT_MONITORING_PLANS.find((plan) => plan.id === planId) ??
    SLOT_ALERT_MONITORING_PLANS[1]
  );
}

/** Minimal tail padding — footer is a sibling below ScrollView, not an overlay. */
export function resolveSlotAlertFlowScrollPadding(screenWidth: number) {
  return scaleSlotAlertFlowSize(screenWidth, 12);
}

export function resolveSlotAlertFlowFooterTopPadding(screenWidth: number) {
  return scaleSlotAlertFlowSize(screenWidth, 8);
}

export function formatSlotAlertStartedAt(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  const minuteLabel = minutes.toString().padStart(2, '0');
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}, ${hour12}:${minuteLabel}${ampm}`;
}

export function formatSlotAlertExpiryDate(date: Date): string {
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}

export function getSlotAlertTrialDays(planId: SlotAlertPlanId): number {
  if (planId === '1-month') {
    return 30;
  }

  if (planId === '3-month') {
    return 90;
  }

  return 180;
}

export function computeSlotAlertExpiresAt(
  startedAt: Date,
  planId: SlotAlertPlanId,
): Date {
  const expiresAt = new Date(startedAt);
  expiresAt.setDate(expiresAt.getDate() + getSlotAlertTrialDays(planId));
  return expiresAt;
}

export function formatSlotAlertPlanLabel(planId: SlotAlertPlanId): string {
  const plan = getSlotAlertPlan(planId);
  if (plan.id === '1-month') {
    return '1 Month';
  }

  if (plan.id === '3-month') {
    return '3 Month';
  }

  return '6 Months';
}
