import { toast } from '@/components/ui/toast';
import { ApplicationShell } from '@/features/application/components/application-shell';
import {
  APPLICATION_HOME_STEP_META,
  APPLICATION_IMPLEMENTED_STEPS,
  APPLICATION_STEP_META,
} from '@/features/application/constants/applicationStepMeta';
import { APPLICATION_TOTAL_STEPS } from '@/features/application/constants/applicationSteps';
import { useApplicationNavigation } from '@/features/application/hooks/useApplicationNavigation';
import { ApplicationStepContent } from '@/features/application/screens/application-step-content';
import { useApplicationFormStore } from '@/features/application/store/applicationFormStore';
import {
  markApplicationReadyForReview,
  useHomeApplicationStore,
} from '@/features/home/store/homeApplicationStore';

function syncHomeApplicationStep(
  step: number,
  activeApplication: ReturnType<
    typeof useHomeApplicationStore.getState
  >['activeApplication'],
  setActiveApplication: ReturnType<
    typeof useHomeApplicationStore.getState
  >['setActiveApplication'],
) {
  const meta = APPLICATION_HOME_STEP_META[step - 1];
  if (!activeApplication || !meta) {
    return;
  }

  setActiveApplication({
    ...activeApplication,
    currentStep: meta.currentStep,
    progressPercent: meta.progressPercent,
    actionTitle: meta.actionTitle,
    actionLabel: 'Next Action',
    estimatedMinutes: meta.estimatedMinutes,
  });
}

export function ApplicationFlowScreen() {
  const { exitToHome } = useApplicationNavigation();
  const applicationStep = useApplicationFormStore((s) => s.applicationStep);
  const setApplicationStep = useApplicationFormStore(
    (s) => s.setApplicationStep,
  );
  const setActiveApplication = useHomeApplicationStore(
    (s) => s.setActiveApplication,
  );
  const activeApplication = useHomeApplicationStore((s) => s.activeApplication);

  const stepIndex = Math.min(
    Math.max(applicationStep, 1),
    APPLICATION_TOTAL_STEPS,
  );
  const stepMeta =
    APPLICATION_STEP_META[stepIndex - 1] ??
    APPLICATION_STEP_META[APPLICATION_STEP_META.length - 1];

  const handleBack = () => {
    if (applicationStep <= 1) {
      exitToHome();
      return;
    }

    const previousStep = applicationStep - 1;
    setApplicationStep(previousStep);
    syncHomeApplicationStep(
      previousStep,
      activeApplication,
      setActiveApplication,
    );
  };

  const handleContinue = () => {
    if (applicationStep >= APPLICATION_IMPLEMENTED_STEPS) {
      markApplicationReadyForReview();
      exitToHome();
      toast.success('Application ready for review.');
      return;
    }

    const nextStep = applicationStep + 1;
    setApplicationStep(nextStep);
    syncHomeApplicationStep(nextStep, activeApplication, setActiveApplication);
  };

  return (
    <ApplicationShell
      contentKey={applicationStep}
      nextAction={stepMeta.nextAction}
      primaryLabel={stepMeta.primaryLabel}
      progressPercent={stepMeta.progressPercent}
      secondaryLabel="Back"
      step={stepIndex}
      stepSubtitle={stepMeta.stepSubtitle}
      onPressFooterBack={handleBack}
      onPressHeaderBack={exitToHome}
      onPressPrimary={handleContinue}
    >
      <ApplicationStepContent step={applicationStep} />
    </ApplicationShell>
  );
}
