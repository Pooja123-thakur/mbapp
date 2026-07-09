import { create } from 'zustand';

import type { Country } from '@/features/onboarding/types/country';
import type { TravelPurpose } from '@/features/onboarding/types/visaDetails';
import { normalizeAlpha2Code } from '@/features/onboarding/utils/countryFlag';
import { appStorage } from '@/lib/mmkv';

const ONBOARDING_STARTED_KEY = 'onboarding.started';
const ONBOARDING_COMPLETED_KEY = 'onboarding.completed';
const ONBOARDING_FLOW_KEY = 'onboarding.flow';
const ONBOARDING_PASSPORT_COUNTRIES_KEY = 'onboarding.passportCountries';
const ONBOARDING_PASSPORT_COUNTRY_LEGACY_KEY = 'onboarding.passportCountry';
const ONBOARDING_RESIDENCE_COUNTRY_KEY = 'onboarding.residenceCountry';
const ONBOARDING_DESTINATION_COUNTRY_KEY = 'onboarding.destinationCountry';
const ONBOARDING_TRIP_TYPE_KEY = 'onboarding.tripType';
const ONBOARDING_TRAVEL_START_KEY = 'onboarding.travelStart';
const ONBOARDING_TRAVEL_END_KEY = 'onboarding.travelEnd';
const ONBOARDING_SCHENGEN_LEGS_KEY = 'onboarding.schengenLegs';
const ONBOARDING_GUIDE_COUNTRY_KEY = 'onboarding.guideCountry';
const ONBOARDING_TRAVEL_PURPOSE_KEY = 'onboarding.travelPurpose';

export type OnboardingFlow = 'explore' | 'visa_preparation';
export type OnboardingTripType = 'single' | 'multi';

export type StoredSchengenLeg = {
  country: Country;
  travelStart: string;
  travelEnd: string;
};

function readBoolean(key: string): boolean {
  return appStorage.getBoolean(key) ?? false;
}

function readFlow(key: string): OnboardingFlow | null {
  const value = appStorage.getString(key);
  if (value === 'explore' || value === 'visa_preparation') return value;
  return null;
}

function readCountry(key: string): Country | null {
  const value = appStorage.getString(key);
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as Partial<Country>;
    if (typeof parsed.name !== 'string' || typeof parsed.alpha2 !== 'string') {
      return null;
    }

    return {
      name: parsed.name,
      alpha2: normalizeAlpha2Code(parsed.alpha2),
    };
  } catch {
    return null;
  }
}

function writeCountry(key: string, country: Country | null) {
  if (!country) {
    appStorage.delete(key);
    return;
  }

  appStorage.set(
    key,
    JSON.stringify({
      name: country.name,
      alpha2: normalizeAlpha2Code(country.alpha2),
    }),
  );
}

function normalizeCountry(country: Partial<Country>): Country | null {
  if (typeof country.name !== 'string' || typeof country.alpha2 !== 'string') {
    return null;
  }

  return {
    name: country.name,
    alpha2: normalizeAlpha2Code(country.alpha2),
  };
}

function readCountries(key: string, legacyKey: string): Country[] {
  const value = appStorage.getString(key);
  if (value) {
    try {
      const parsed = JSON.parse(value) as Partial<Country>[];
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => normalizeCountry(item))
          .filter((item): item is Country => item != null);
      }
    } catch {
      // fall through to legacy single-country key
    }
  }

  const legacyCountry = readCountry(legacyKey);
  return legacyCountry ? [legacyCountry] : [];
}

function writeCountries(key: string, countries: Country[]) {
  if (countries.length === 0) {
    appStorage.delete(key);
    return;
  }

  appStorage.set(
    key,
    JSON.stringify(
      countries.map((country) => ({
        name: country.name,
        alpha2: normalizeAlpha2Code(country.alpha2),
      })),
    ),
  );
}

function readTripType(key: string): OnboardingTripType | null {
  const value = appStorage.getString(key);
  if (value === 'single' || value === 'multi') {
    return value;
  }

  return null;
}

function readDateKey(key: string): string | null {
  const value = appStorage.getString(key);
  return value ?? null;
}

function readTravelPurpose(key: string): TravelPurpose | null {
  const value = appStorage.getString(key);
  if (
    value === 'tourism' ||
    value === 'business' ||
    value === 'study' ||
    value === 'transit'
  ) {
    return value;
  }

  return null;
}

function readSchengenLegs(key: string): StoredSchengenLeg[] {
  const value = appStorage.getString(key);
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as StoredSchengenLeg[];
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((leg) => {
        const country = normalizeCountry(leg.country);
        if (
          !country ||
          typeof leg.travelStart !== 'string' ||
          typeof leg.travelEnd !== 'string'
        ) {
          return null;
        }

        return {
          country,
          travelStart: leg.travelStart,
          travelEnd: leg.travelEnd,
        };
      })
      .filter((leg): leg is StoredSchengenLeg => leg != null);
  } catch {
    return [];
  }
}

function writeSchengenLegs(key: string, legs: StoredSchengenLeg[]) {
  if (legs.length === 0) {
    appStorage.delete(key);
    return;
  }

  appStorage.set(
    key,
    JSON.stringify(
      legs.map((leg) => ({
        country: {
          name: leg.country.name,
          alpha2: normalizeAlpha2Code(leg.country.alpha2),
        },
        travelStart: leg.travelStart,
        travelEnd: leg.travelEnd,
      })),
    ),
  );
}

type OnboardingStore = {
  started: boolean;
  completed: boolean;
  flow: OnboardingFlow | null;
  passportCountries: Country[];
  residenceCountry: Country | null;
  destinationCountry: Country | null;
  guideCountry: Country | null;
  tripType: OnboardingTripType | null;
  travelStart: string | null;
  travelEnd: string | null;
  schengenLegs: StoredSchengenLeg[];
  travelPurpose: TravelPurpose | null;
  beginOnboarding: () => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  /** Clears saved progress without wiping started/completed session flags. */
  resetOnboardingProgress: () => void;
  setFlow: (flow: OnboardingFlow) => void;
  setPassportCountries: (countries: Country[]) => void;
  setResidenceCountry: (country: Country | null) => void;
  setDestinationCountry: (country: Country | null) => void;
  setGuideCountry: (country: Country | null) => void;
  setTripDetails: (details: {
    tripType: OnboardingTripType;
    travelStart: string;
    travelEnd: string;
    schengenLegs?: StoredSchengenLeg[];
    guideCountry?: Country | null;
  }) => void;
  setTravelPurpose: (purpose: TravelPurpose | null) => void;
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  started: readBoolean(ONBOARDING_STARTED_KEY),
  completed: readBoolean(ONBOARDING_COMPLETED_KEY),
  flow: readFlow(ONBOARDING_FLOW_KEY),
  passportCountries: readCountries(
    ONBOARDING_PASSPORT_COUNTRIES_KEY,
    ONBOARDING_PASSPORT_COUNTRY_LEGACY_KEY,
  ),
  residenceCountry: readCountry(ONBOARDING_RESIDENCE_COUNTRY_KEY),
  destinationCountry: readCountry(ONBOARDING_DESTINATION_COUNTRY_KEY),
  guideCountry: readCountry(ONBOARDING_GUIDE_COUNTRY_KEY),
  tripType: readTripType(ONBOARDING_TRIP_TYPE_KEY),
  travelStart: readDateKey(ONBOARDING_TRAVEL_START_KEY),
  travelEnd: readDateKey(ONBOARDING_TRAVEL_END_KEY),
  schengenLegs: readSchengenLegs(ONBOARDING_SCHENGEN_LEGS_KEY),
  travelPurpose: readTravelPurpose(ONBOARDING_TRAVEL_PURPOSE_KEY),

  beginOnboarding: () => {
    appStorage.set(ONBOARDING_STARTED_KEY, true);
    appStorage.set(ONBOARDING_COMPLETED_KEY, false);
    set({ started: true, completed: false });
  },

  completeOnboarding: () => {
    appStorage.set(ONBOARDING_STARTED_KEY, true);
    appStorage.set(ONBOARDING_COMPLETED_KEY, true);
    set({ started: true, completed: true });
  },

  setFlow: (flow) => {
    appStorage.set(ONBOARDING_FLOW_KEY, flow);
    set({ flow });
  },

  setPassportCountries: (countries) => {
    const normalized = countries
      .map((country) => normalizeCountry(country))
      .filter((country): country is Country => country != null);
    writeCountries(ONBOARDING_PASSPORT_COUNTRIES_KEY, normalized);
    set({ passportCountries: normalized });
  },

  setResidenceCountry: (country) => {
    writeCountry(ONBOARDING_RESIDENCE_COUNTRY_KEY, country);
    set({ residenceCountry: country });
  },

  setDestinationCountry: (country) => {
    writeCountry(ONBOARDING_DESTINATION_COUNTRY_KEY, country);
    set({ destinationCountry: country });
  },

  setGuideCountry: (country) => {
    writeCountry(ONBOARDING_GUIDE_COUNTRY_KEY, country);
    set({ guideCountry: country });
  },

  setTripDetails: ({
    tripType,
    travelStart,
    travelEnd,
    schengenLegs = [],
    guideCountry = null,
  }) => {
    appStorage.set(ONBOARDING_TRIP_TYPE_KEY, tripType);
    appStorage.set(ONBOARDING_TRAVEL_START_KEY, travelStart);
    appStorage.set(ONBOARDING_TRAVEL_END_KEY, travelEnd);
    writeSchengenLegs(ONBOARDING_SCHENGEN_LEGS_KEY, schengenLegs);
    writeCountry(ONBOARDING_GUIDE_COUNTRY_KEY, guideCountry);
    set({
      tripType,
      travelStart,
      travelEnd,
      schengenLegs,
      guideCountry,
    });
  },

  setTravelPurpose: (purpose) => {
    if (!purpose) {
      appStorage.delete(ONBOARDING_TRAVEL_PURPOSE_KEY);
      set({ travelPurpose: null });
      return;
    }

    appStorage.set(ONBOARDING_TRAVEL_PURPOSE_KEY, purpose);
    set({ travelPurpose: purpose });
  },

  resetOnboarding: () => {
    appStorage.delete(ONBOARDING_STARTED_KEY);
    appStorage.delete(ONBOARDING_COMPLETED_KEY);
    appStorage.delete(ONBOARDING_FLOW_KEY);
    appStorage.delete(ONBOARDING_PASSPORT_COUNTRIES_KEY);
    appStorage.delete(ONBOARDING_PASSPORT_COUNTRY_LEGACY_KEY);
    appStorage.delete(ONBOARDING_RESIDENCE_COUNTRY_KEY);
    appStorage.delete(ONBOARDING_DESTINATION_COUNTRY_KEY);
    appStorage.delete(ONBOARDING_TRIP_TYPE_KEY);
    appStorage.delete(ONBOARDING_TRAVEL_START_KEY);
    appStorage.delete(ONBOARDING_TRAVEL_END_KEY);
    appStorage.delete(ONBOARDING_SCHENGEN_LEGS_KEY);
    appStorage.delete(ONBOARDING_GUIDE_COUNTRY_KEY);
    appStorage.delete(ONBOARDING_TRAVEL_PURPOSE_KEY);
    set({
      started: false,
      completed: false,
      flow: null,
      passportCountries: [],
      residenceCountry: null,
      destinationCountry: null,
      guideCountry: null,
      tripType: null,
      travelStart: null,
      travelEnd: null,
      schengenLegs: [],
      travelPurpose: null,
    });
  },

  resetOnboardingProgress: () => {
    appStorage.delete(ONBOARDING_FLOW_KEY);
    appStorage.delete(ONBOARDING_PASSPORT_COUNTRIES_KEY);
    appStorage.delete(ONBOARDING_PASSPORT_COUNTRY_LEGACY_KEY);
    appStorage.delete(ONBOARDING_RESIDENCE_COUNTRY_KEY);
    appStorage.delete(ONBOARDING_DESTINATION_COUNTRY_KEY);
    appStorage.delete(ONBOARDING_TRIP_TYPE_KEY);
    appStorage.delete(ONBOARDING_TRAVEL_START_KEY);
    appStorage.delete(ONBOARDING_TRAVEL_END_KEY);
    appStorage.delete(ONBOARDING_SCHENGEN_LEGS_KEY);
    appStorage.delete(ONBOARDING_GUIDE_COUNTRY_KEY);
    appStorage.delete(ONBOARDING_TRAVEL_PURPOSE_KEY);
    set({
      flow: null,
      passportCountries: [],
      residenceCountry: null,
      destinationCountry: null,
      guideCountry: null,
      tripType: null,
      travelStart: null,
      travelEnd: null,
      schengenLegs: [],
      travelPurpose: null,
    });
  },
}));
