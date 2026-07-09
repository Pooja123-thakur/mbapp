import { create } from 'zustand';

import { APPLICATION_HOME_STEP_META } from '@/features/application/constants/applicationStepMeta';
import { useApplicationFormStore } from '@/features/application/store/applicationFormStore';
import type { HomeActiveApplication } from '@/features/home/types/homeDashboard';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import type { Country } from '@/features/onboarding/types/country';
import { normalizeAlpha2Code } from '@/features/onboarding/utils/countryFlag';
import { appStorage } from '@/lib/mmkv';

const ACTIVE_APPLICATION_KEY = 'home.activeApplication';
const PAYMENT_COMPLETED_KEY = 'home.paymentCompleted';

const FALLBACK_COUNTRY: Country = { name: 'Spain', alpha2: 'ES' };

function createApplicationId(alpha2: string): string {
  const prefix = alpha2.toUpperCase();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${suffix}`;
}

function toPersistedApplication(
  application: HomeActiveApplication,
): HomeActiveApplication {
  const stepMeta = APPLICATION_HOME_STEP_META[application.currentStep - 1];
  const isCompletedSnapshot =
    application.applicationStatus === 'ready_for_review' ||
    application.progressPercent >= 100;

  if (isCompletedSnapshot) {
    return {
      ...application,
      applicationStatus: 'in_progress',
      actionDescription: undefined,
      progressPercent: stepMeta?.progressPercent ?? 14,
      actionLabel: application.currentStep === 1 ? 'New Action' : 'Next Action',
      actionTitle: stepMeta?.actionTitle ?? 'About You',
      estimatedMinutes: stepMeta?.estimatedMinutes ?? 3,
    };
  }

  return {
    ...application,
    applicationStatus: 'in_progress',
    actionDescription: undefined,
  };
}

function normalizeStoredApplication(
  application: HomeActiveApplication,
): HomeActiveApplication {
  const wasCompletedSnapshot =
    application.applicationStatus === 'ready_for_review' ||
    (application.progressPercent >= 100 && application.currentStep >= 7);

  if (wasCompletedSnapshot) {
    return {
      ...application,
      applicationStatus: 'in_progress',
      progressPercent: 14,
      currentStep: 1,
      totalSteps: 7,
      actionLabel: 'New Action',
      actionTitle: 'About You',
      estimatedMinutes: 3,
      actionDescription: undefined,
    };
  }

  return toPersistedApplication(application);
}

function readRawActiveApplication(): HomeActiveApplication | null {
  const value = appStorage.getString(ACTIVE_APPLICATION_KEY);
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as HomeActiveApplication;
    if (
      typeof parsed.applicationId !== 'string' ||
      typeof parsed.country?.name !== 'string' ||
      typeof parsed.country?.alpha2 !== 'string'
    ) {
      return null;
    }

    return {
      ...parsed,
      country: {
        name: parsed.country.name,
        alpha2: normalizeAlpha2Code(parsed.country.alpha2),
      },
    };
  } catch {
    return null;
  }
}

/** Step-1 in-progress card — used on every cold start / reload (no backend yet). */
function toStepOneApplication(
  application: HomeActiveApplication,
): HomeActiveApplication {
  return {
    ...application,
    applicationStatus: 'in_progress',
    progressPercent: 14,
    currentStep: 1,
    totalSteps: 7,
    actionLabel: 'New Action',
    actionTitle: 'About You',
    estimatedMinutes: 3,
    actionDescription: undefined,
  };
}

function readActiveApplication(): HomeActiveApplication | null {
  const raw = readRawActiveApplication();
  if (!raw) {
    return null;
  }

  return normalizeStoredApplication(raw);
}

function bootstrapApplicationFromStorage(): HomeActiveApplication | null {
  const raw = readRawActiveApplication();
  if (!raw) {
    return null;
  }

  const baseline = toStepOneApplication(raw);
  writeActiveApplication(baseline);
  useApplicationFormStore.getState().setApplicationStep(1);
  return baseline;
}

function writeActiveApplication(application: HomeActiveApplication | null) {
  if (!application) {
    appStorage.delete(ACTIVE_APPLICATION_KEY);
    return;
  }

  appStorage.set(ACTIVE_APPLICATION_KEY, JSON.stringify(application));
}

function readPaymentCompleted(): boolean {
  return appStorage.getBoolean(PAYMENT_COMPLETED_KEY) ?? false;
}

function writePaymentCompleted(completed: boolean) {
  if (completed) {
    appStorage.set(PAYMENT_COMPLETED_KEY, true);
    return;
  }

  appStorage.delete(PAYMENT_COMPLETED_KEY);
}

type HomeApplicationStore = {
  activeApplication: HomeActiveApplication | null;
  paymentCompleted: boolean;
  reviewCompletedSession: boolean;
  setActiveApplication: (application: HomeActiveApplication) => void;
  setReviewCompletedSession: (completed: boolean) => void;
  clearActiveApplication: () => void;
  hydrateFromStorage: () => void;
};

export function getHomeDisplayApplication(
  application: HomeActiveApplication | null,
  reviewCompletedSession: boolean,
): HomeActiveApplication | null {
  if (!application) {
    return null;
  }

  if (!reviewCompletedSession) {
    return application;
  }

  return {
    ...application,
    applicationStatus: 'ready_for_review',
    progressPercent: 100,
    currentStep: 7,
    totalSteps: 7,
    actionLabel: 'Completed',
    actionTitle: 'Review & Submit',
    actionDescription:
      'All forms completed. Review and submit your application.',
    estimatedMinutes: 0,
  };
}

export const useHomeApplicationStore = create<HomeApplicationStore>(
  (set, get) => ({
    activeApplication: bootstrapApplicationFromStorage(),
    paymentCompleted: readPaymentCompleted(),
    reviewCompletedSession: false,

    setActiveApplication: (application) => {
      const persisted = toPersistedApplication(application);
      writeActiveApplication(persisted);
      writePaymentCompleted(true);
      set({ activeApplication: persisted, paymentCompleted: true });
    },

    setReviewCompletedSession: (completed) => {
      set({ reviewCompletedSession: completed });
    },

    clearActiveApplication: () => {
      writeActiveApplication(null);
      writePaymentCompleted(false);
      set({
        activeApplication: null,
        paymentCompleted: false,
        reviewCompletedSession: false,
      });
    },

    hydrateFromStorage: () => {
      const paymentCompleted = readPaymentCompleted();

      set((state) => {
        if (state.reviewCompletedSession) {
          if (state.paymentCompleted === paymentCompleted) {
            return state;
          }

          return { ...state, paymentCompleted };
        }

        const activeApplication = readActiveApplication();
        return {
          activeApplication,
          paymentCompleted,
          reviewCompletedSession: false,
        };
      });
    },
  }),
);

export function createActiveApplicationPayload(input: {
  applicationId: string;
  country: Country;
  visaTypeLabel: string;
}): HomeActiveApplication {
  return {
    applicationId: input.applicationId,
    country: input.country,
    visaTypeLabel: input.visaTypeLabel,
    progressPercent: 14,
    currentStep: 1,
    totalSteps: 7,
    actionLabel: 'New Action',
    actionTitle: 'About You',
    estimatedMinutes: 3,
    applicationStatus: 'in_progress',
  };
}

/** Session-only: green completed card until app reload (no backend yet). */
export function markApplicationReadyForReview() {
  useHomeApplicationStore.getState().setReviewCompletedSession(true);
  useApplicationFormStore.getState().setApplicationStep(7);
}

/** Call after successful payment so Home tab shows the active application dashboard. */
export function persistPaidHomeApplication(applicationId?: string) {
  const onboarding = useOnboardingStore.getState();
  const homeStore = useHomeApplicationStore.getState();
  const country =
    onboarding.guideCountry ??
    onboarding.destinationCountry ??
    homeStore.activeApplication?.country ??
    FALLBACK_COUNTRY;

  const tripType = onboarding.tripType;
  const visaTypeLabel =
    tripType === 'multi' ? 'Multi-Country Visa' : 'Schengen Visa';

  const resolvedApplicationId =
    applicationId ??
    homeStore.activeApplication?.applicationId ??
    createApplicationId(country.alpha2);

  onboarding.setFlow('visa_preparation');
  homeStore.setActiveApplication(
    createActiveApplicationPayload({
      applicationId: resolvedApplicationId,
      country,
      visaTypeLabel,
    }),
  );
}

export function hasPaidHomeDashboard(): boolean {
  const state = useHomeApplicationStore.getState();
  return state.paymentCompleted || state.activeApplication != null;
}
