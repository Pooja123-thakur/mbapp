import type { HomeIconName } from '@/features/home/constants/homeIcons';

export type AppointmentChecklistPreparedDocument = {
  id: string;
  title: string;
  icon: HomeIconName;
};

export type AppointmentChecklistBringDocument = {
  id: string;
  title: string;
  badge?: 'Original' | 'Copies';
  initiallyChecked?: boolean;
};

export type AppointmentChecklistContent = {
  appointmentDaysLabel: string;
  readyPercent: number;
  statusTitle: string;
  documentsPreparedLabel: string;
  progressBadgeLabel: string;
  appointmentDate: string;
  appointmentTime: string;
  visaCenterName: string;
  visaCenterLocation: string;
  preparedDocuments: AppointmentChecklistPreparedDocument[];
  bringDocuments: AppointmentChecklistBringDocument[];
  whyChecklistTitle: string;
  whyChecklistDescription: string;
};
