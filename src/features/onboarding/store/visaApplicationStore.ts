import { create } from 'zustand';

import type { AppointmentTiming } from '@/features/onboarding/constants/appointmentCities';
import type { Country } from '@/features/onboarding/types/country';
import { normalizeAlpha2Code } from '@/features/onboarding/utils/countryFlag';
import { appStorage } from '@/lib/mmkv';

const VISA_APPOINTMENT_KEY = 'visa.draft.appointment';
const VISA_TRAVELLERS_KEY = 'visa.draft.travellers';
const VISA_SERVICES_KEY = 'visa.draft.services';

export type Traveller = {
  id: string;
  firstName: string;
  lastName: string;
  passportNumber: string;
  nationality: Country;
  isPrimary: boolean;
};

export type AppointmentBooking = {
  cityId: string;
  cityName: string;
  dateIso: string;
  dateLabel: string;
  dayLabel: string;
  timeLabel: string;
  timingPeriod: string;
};

export type TravelServiceSelection = {
  completePackage: boolean;
  flight: boolean;
  hotel: boolean;
  insurance: boolean;
  packageDealId: string | null;
};

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const MONTH_NAMES = [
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

function normalizeCountry(country: Partial<Country>): Country | null {
  if (typeof country.name !== 'string' || typeof country.alpha2 !== 'string') {
    return null;
  }

  return {
    name: country.name,
    alpha2: normalizeAlpha2Code(country.alpha2),
  };
}

function readAppointment(): AppointmentBooking | null {
  const value = appStorage.getString(VISA_APPOINTMENT_KEY);
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as Partial<AppointmentBooking>;
    if (
      typeof parsed.cityId !== 'string' ||
      typeof parsed.cityName !== 'string' ||
      typeof parsed.dateIso !== 'string' ||
      typeof parsed.dateLabel !== 'string' ||
      typeof parsed.dayLabel !== 'string' ||
      typeof parsed.timeLabel !== 'string' ||
      typeof parsed.timingPeriod !== 'string'
    ) {
      return null;
    }

    return parsed as AppointmentBooking;
  } catch {
    return null;
  }
}

function writeAppointment(appointment: AppointmentBooking | null) {
  if (!appointment) {
    appStorage.delete(VISA_APPOINTMENT_KEY);
    return;
  }

  appStorage.set(VISA_APPOINTMENT_KEY, JSON.stringify(appointment));
}

function readTravellers(): Traveller[] {
  const value = appStorage.getString(VISA_TRAVELLERS_KEY);
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as Partial<Traveller>[];
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((item) => {
        const nationality = normalizeCountry(item.nationality ?? {});
        if (
          typeof item.id !== 'string' ||
          typeof item.firstName !== 'string' ||
          typeof item.lastName !== 'string' ||
          typeof item.passportNumber !== 'string' ||
          typeof item.isPrimary !== 'boolean' ||
          !nationality
        ) {
          return null;
        }

        return {
          id: item.id,
          firstName: item.firstName,
          lastName: item.lastName,
          passportNumber: item.passportNumber,
          nationality,
          isPrimary: item.isPrimary,
        };
      })
      .filter((item): item is Traveller => item != null);
  } catch {
    return [];
  }
}

function writeTravellers(travellers: Traveller[]) {
  if (travellers.length === 0) {
    appStorage.delete(VISA_TRAVELLERS_KEY);
    return;
  }

  appStorage.set(
    VISA_TRAVELLERS_KEY,
    JSON.stringify(
      travellers.map((traveller) => ({
        ...traveller,
        nationality: {
          name: traveller.nationality.name,
          alpha2: normalizeAlpha2Code(traveller.nationality.alpha2),
        },
      })),
    ),
  );
}

function readServices(): TravelServiceSelection {
  const value = appStorage.getString(VISA_SERVICES_KEY);
  if (!value) {
    return defaultServices;
  }

  try {
    const parsed = JSON.parse(value) as Partial<TravelServiceSelection>;
    return {
      completePackage:
        parsed.completePackage ?? defaultServices.completePackage,
      flight: parsed.flight ?? defaultServices.flight,
      hotel: parsed.hotel ?? defaultServices.hotel,
      insurance: parsed.insurance ?? defaultServices.insurance,
      packageDealId:
        typeof parsed.packageDealId === 'string' ? parsed.packageDealId : null,
    };
  } catch {
    return defaultServices;
  }
}

function writeServices(services: TravelServiceSelection) {
  appStorage.set(VISA_SERVICES_KEY, JSON.stringify(services));
}

export function formatAppointmentLabels(date: Date, timing: AppointmentTiming) {
  return {
    dateLabel: `${date.getDate()} ${MONTH_NAMES[date.getMonth()]}/${date.getFullYear()}`,
    dayLabel: DAY_NAMES[date.getDay()] ?? '—',
    timeLabel:
      timing === 'morning'
        ? 'Before 12 PM'
        : timing === 'afternoon'
          ? 'After 12 PM'
          : 'Flexible',
    timingPeriod:
      timing === 'morning'
        ? 'Morning'
        : timing === 'afternoon'
          ? 'Afternoon'
          : 'Anytime',
  };
}

type VisaApplicationStore = {
  appointment: AppointmentBooking | null;
  travellers: Traveller[];
  services: TravelServiceSelection;
  setAppointment: (appointment: AppointmentBooking | null) => void;
  setPrimaryTraveller: (traveller: Omit<Traveller, 'id' | 'isPrimary'>) => void;
  addTraveller: (traveller: Omit<Traveller, 'id' | 'isPrimary'>) => void;
  updateTraveller: (
    id: string,
    traveller: Omit<Traveller, 'id' | 'isPrimary'>,
  ) => void;
  setServices: (services: TravelServiceSelection) => void;
  resetVisaApplication: () => void;
};

const defaultServices: TravelServiceSelection = {
  completePackage: true,
  flight: false,
  hotel: false,
  insurance: false,
  packageDealId: null,
};

/** No travel-doc package selected (web equivalent of `travel_docs_requested: 'none'`). */
export const EMPTY_TRAVEL_SERVICES: TravelServiceSelection = {
  completePackage: false,
  flight: false,
  hotel: false,
  insurance: false,
  packageDealId: null,
};

export function hasSelectedTravelServices(
  services: TravelServiceSelection,
): boolean {
  return (
    services.completePackage ||
    services.flight ||
    services.hotel ||
    services.insurance ||
    services.packageDealId != null
  );
}

function createTravellerId() {
  return `traveller-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useVisaApplicationStore = create<VisaApplicationStore>((set) => ({
  appointment: readAppointment(),
  travellers: readTravellers(),
  services: readServices(),

  setAppointment: (appointment) => {
    writeAppointment(appointment);
    set({ appointment });
  },

  setPrimaryTraveller: (traveller) => {
    const travellers = [
      {
        ...traveller,
        id: createTravellerId(),
        isPrimary: true,
      },
    ];
    writeTravellers(travellers);
    set({ travellers });
  },

  addTraveller: (traveller) =>
    set((state) => {
      const travellers = [
        ...state.travellers,
        {
          ...traveller,
          id: createTravellerId(),
          isPrimary: false,
        },
      ];
      writeTravellers(travellers);
      return { travellers };
    }),

  updateTraveller: (id, traveller) =>
    set((state) => {
      const travellers = state.travellers.map((item) =>
        item.id === id ? { ...item, ...traveller } : item,
      );
      writeTravellers(travellers);
      return { travellers };
    }),

  setServices: (services) => {
    writeServices(services);
    set({ services });
  },

  resetVisaApplication: () => {
    writeAppointment(null);
    writeTravellers([]);
    writeServices(defaultServices);
    set({
      appointment: null,
      travellers: [],
      services: defaultServices,
    });
  },
}));
