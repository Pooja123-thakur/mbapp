import { Ionicons } from '@expo/vector-icons';

export type AppointmentCityStatus = 'available' | 'limited' | 'unavailable';

type IoniconName = keyof typeof Ionicons.glyphMap;

export type AppointmentCity = {
  id: string;
  name: string;
  status: AppointmentCityStatus;
  availabilityLabel: string;
  slots: number;
  icon: IoniconName;
  iconBg: string;
  iconColor: string;
  themeColor: string;
};

export type AppointmentTiming = 'morning' | 'afternoon' | 'anytime';

export type AppointmentSlotDay = {
  year: number;
  month: number;
  day: number;
  slots: number;
};

export const APPOINTMENT_CITIES: AppointmentCity[] = [
  {
    id: 'new-delhi',
    name: 'New Delhi',
    status: 'available',
    availabilityLabel: 'Next availability : 28 May',
    slots: 12,
    icon: 'business-outline',
    iconBg: '#e8f7ee',
    iconColor: '#1f9d55',
    themeColor: '#1f9d55',
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    status: 'limited',
    availabilityLabel: 'Limited Availability',
    slots: 5,
    icon: 'boat-outline',
    iconBg: '#fff3e6',
    iconColor: '#e67e22',
    themeColor: '#e67e22',
  },
  {
    id: 'chennai',
    name: 'Chennai',
    status: 'available',
    availabilityLabel: 'Next availability : 2 June',
    slots: 12,
    icon: 'train-outline',
    iconBg: '#e8f7ee',
    iconColor: '#1f9d55',
    themeColor: '#1f9d55',
  },
  {
    id: 'bangalore',
    name: 'Bangalore',
    status: 'unavailable',
    availabilityLabel: 'No slot available',
    slots: 0,
    icon: 'library-outline',
    iconBg: '#fdecec',
    iconColor: '#e74c3c',
    themeColor: '#e74c3c',
  },
];

export const APPOINTMENT_SLOTS_BY_CITY: Record<string, AppointmentSlotDay[]> = {
  'new-delhi': [
    { year: 2026, month: 4, day: 15, slots: 3 },
    { year: 2026, month: 4, day: 18, slots: 12 },
    { year: 2026, month: 4, day: 22, slots: 6 },
    { year: 2026, month: 4, day: 27, slots: 9 },
    { year: 2026, month: 4, day: 28, slots: 12 },
    { year: 2026, month: 4, day: 29, slots: 8 },
  ],
  mumbai: [
    { year: 2026, month: 4, day: 16, slots: 2 },
    { year: 2026, month: 4, day: 20, slots: 5 },
    { year: 2026, month: 4, day: 24, slots: 3 },
    { year: 2026, month: 4, day: 29, slots: 5 },
  ],
  chennai: [
    { year: 2026, month: 4, day: 14, slots: 8 },
    { year: 2026, month: 4, day: 19, slots: 12 },
    { year: 2026, month: 4, day: 25, slots: 7 },
    { year: 2026, month: 5, day: 2, slots: 12 },
  ],
};

export const APPOINTMENT_TIMING_OPTIONS: {
  key: AppointmentTiming;
  label: string;
}[] = [
  { key: 'morning', label: 'Morning' },
  { key: 'afternoon', label: 'Afternoon' },
  { key: 'anytime', label: 'Anytime' },
];
