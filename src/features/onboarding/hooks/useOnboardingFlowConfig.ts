import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import type { SlotServicePackageId } from '@/features/slots/constants/slotServicePackages';
import { SLOT_BOOKING_TOTAL_STEPS } from '@/features/slots/constants/slotServicePackages';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';

type StepConfig = {
  stepLabel: string;
  currentStep: number;
  totalSteps: number;
};

type FlowConfig = {
  isVisaPrep: boolean;
  isExplore: boolean;
  isSlotBooking: boolean;
  /** True only for the abbreviated 5-step appointment slot booking package flow. */
  isAppointmentSlotBookingFlow: boolean;
  chooseService: StepConfig;
  destinationSelection: StepConfig;
  setupProfile: StepConfig;
  purposeOfTravel: StepConfig;
  appointmentSlot: StepConfig;
  passportUpload: StepConfig;
  passportDetails: StepConfig;
  prepareVisaAppointment: StepConfig;
  whosTraveling: StepConfig;
  travelServices: StepConfig;
  orderSummary: StepConfig;
};

const VISA_PREP_TOTAL_STEPS = 8;
const EXPLORE_TOTAL_STEPS = 2;

function buildSlotBookingStep(step: number): StepConfig {
  return {
    stepLabel: `Step ${step} of ${SLOT_BOOKING_TOTAL_STEPS}`,
    currentStep: step,
    totalSteps: SLOT_BOOKING_TOTAL_STEPS,
  };
}

function buildVisaPrepStep(step: number): StepConfig {
  return {
    stepLabel: `${step} of ${VISA_PREP_TOTAL_STEPS} steps completed`,
    currentStep: step,
    totalSteps: VISA_PREP_TOTAL_STEPS,
  };
}

function isAppointmentSlotPackage(
  isSlotBooking: boolean,
  selectedPackage: SlotServicePackageId | null,
) {
  return isSlotBooking && selectedPackage === 'appointment_slot';
}

function buildAppointmentSlotBookingFlowConfig(
  wantsTravelDocumentation: boolean | null,
): FlowConfig {
  const skippedTravelDocs = wantsTravelDocumentation === false;

  return {
    isVisaPrep: false,
    isExplore: false,
    isSlotBooking: true,
    isAppointmentSlotBookingFlow: true,
    chooseService: buildSlotBookingStep(1),
    destinationSelection: buildSlotBookingStep(1),
    setupProfile: buildSlotBookingStep(1),
    purposeOfTravel: buildSlotBookingStep(1),
    appointmentSlot: buildSlotBookingStep(1),
    passportUpload: buildSlotBookingStep(2),
    passportDetails: buildSlotBookingStep(3),
    prepareVisaAppointment: buildSlotBookingStep(4),
    whosTraveling: buildSlotBookingStep(4),
    travelServices: buildSlotBookingStep(5),
    orderSummary: buildSlotBookingStep(skippedTravelDocs ? 5 : 5),
  };
}

function buildVisaPreparationFlowConfig(options?: {
  isSlotBooking?: boolean;
  chooseServiceStep?: StepConfig;
}): FlowConfig {
  const isSlotBooking = options?.isSlotBooking ?? false;

  return {
    isVisaPrep: true,
    isExplore: false,
    isSlotBooking,
    isAppointmentSlotBookingFlow: false,
    chooseService:
      options?.chooseServiceStep ??
      ({
        stepLabel: '1 of 1 steps completed',
        currentStep: 1,
        totalSteps: 1,
      } satisfies StepConfig),
    destinationSelection: buildVisaPrepStep(3),
    setupProfile: buildVisaPrepStep(1),
    purposeOfTravel: buildVisaPrepStep(2),
    appointmentSlot: buildVisaPrepStep(4),
    passportUpload: buildVisaPrepStep(5),
    passportDetails: buildVisaPrepStep(5),
    prepareVisaAppointment: {
      stepLabel: '1 of 1 steps completed',
      currentStep: 1,
      totalSteps: 1,
    },
    whosTraveling: buildVisaPrepStep(6),
    travelServices: buildVisaPrepStep(7),
    orderSummary: buildVisaPrepStep(8),
  };
}

function buildSlotCompleteVisaFlowConfig(): FlowConfig {
  return {
    isVisaPrep: true,
    isExplore: false,
    isSlotBooking: true,
    isAppointmentSlotBookingFlow: false,
    chooseService: buildVisaPrepStep(1),
    destinationSelection: buildVisaPrepStep(2),
    setupProfile: buildVisaPrepStep(1),
    purposeOfTravel: buildVisaPrepStep(1),
    appointmentSlot: buildVisaPrepStep(3),
    passportUpload: buildVisaPrepStep(4),
    passportDetails: buildVisaPrepStep(4),
    prepareVisaAppointment: buildVisaPrepStep(4),
    whosTraveling: buildVisaPrepStep(5),
    travelServices: buildVisaPrepStep(6),
    orderSummary: buildVisaPrepStep(7),
  };
}

function buildExploreStep(step: number): StepConfig {
  return {
    stepLabel: `${step} of ${EXPLORE_TOTAL_STEPS} steps completed`,
    currentStep: step,
    totalSteps: EXPLORE_TOTAL_STEPS,
  };
}

function buildExploreFlowConfig(): FlowConfig {
  return {
    isVisaPrep: false,
    isExplore: true,
    isSlotBooking: false,
    isAppointmentSlotBookingFlow: false,
    chooseService: {
      stepLabel: '1 of 1 steps completed',
      currentStep: 1,
      totalSteps: 1,
    },
    destinationSelection: buildExploreStep(2),
    setupProfile: buildExploreStep(1),
    purposeOfTravel: buildExploreStep(2),
    appointmentSlot: buildExploreStep(2),
    passportUpload: buildExploreStep(2),
    passportDetails: buildExploreStep(2),
    prepareVisaAppointment: {
      stepLabel: '1 of 1 steps completed',
      currentStep: 1,
      totalSteps: 1,
    },
    whosTraveling: buildExploreStep(2),
    travelServices: buildExploreStep(2),
    orderSummary: buildExploreStep(2),
  };
}

/**
 * Returns flow-aware step configuration for shared onboarding screens.
 *
 * Explore flow:      setup-profile (1/2) → purpose-of-travel (2/2) → destination-processing loader → Explore tab
 * Visa-prep flow:    setup-profile (1/8) → purpose-of-travel (2/8) → destination (3/8) → visa-guide → appointment-slot (4/8) → upload-passport (5/8) → …
 * Slot-booking flow (appointment slot package only): choose-service (1/5) → upload-passport (2/5) → prepare-visa-appointment (4/5) → travel-services/review-slot-booking-pay (5/5)
 * Slot + complete visa package: choose-service (1/8) → destination (2/8) → visa-guide → appointment-slot (3/8) → upload-passport (4/8) → …
 */
export function useOnboardingFlowConfig(): FlowConfig {
  const flow = useOnboardingStore((s) => s.flow);
  const isSlotBooking = useSlotBookingStore((s) => s.isActive);
  const wantsTravelDocumentation = useSlotBookingStore(
    (s) => s.wantsTravelDocumentation,
  );
  const selectedSlotPackage = useSlotBookingStore((s) => s.selectedPackage);
  if (flow === 'explore') {
    return buildExploreFlowConfig();
  }

  if (isAppointmentSlotPackage(isSlotBooking, selectedSlotPackage)) {
    return buildAppointmentSlotBookingFlowConfig(wantsTravelDocumentation);
  }

  if (isSlotBooking && selectedSlotPackage === 'complete_visa') {
    return buildSlotCompleteVisaFlowConfig();
  }

  if (flow === 'visa_preparation') {
    return buildVisaPreparationFlowConfig();
  }

  return buildExploreFlowConfig();
}
