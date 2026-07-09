import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type DestinationProcessingPhase =
  | 'processing'
  | 'step_completed'
  | 'all_completed';
export type DestinationStepStatus = 'pending' | 'processing' | 'completed';

export type DestinationProcessingStep = {
  id: 'curation' | 'best_country' | 'requirements';
  title: string;
  loadingSubtitle: string;
  successSubtitle: string;
  status: DestinationStepStatus;
};

const BASE_STEPS: Omit<DestinationProcessingStep, 'status'>[] = [
  {
    id: 'curation',
    title: 'Curating recommendations',
    loadingSubtitle: 'Curating options...',
    successSubtitle: 'Destinations curated',
  },
  {
    id: 'best_country',
    title: 'Find a best Visa Country',
    loadingSubtitle: 'Searching Valuable visa...',
    successSubtitle: 'Found best Countries',
  },
  {
    id: 'requirements',
    title: 'Checking visa requirements',
    loadingSubtitle: 'Scanning Info...',
    successSubtitle: 'Requirements verified',
  },
];

type UseDestinationProcessingReturn = {
  phase: DestinationProcessingPhase;
  steps: DestinationProcessingStep[];
  allCompleted: boolean;
  reset: () => void;
};

function buildInitialSteps(): DestinationProcessingStep[] {
  return BASE_STEPS.map((step, index) => ({
    ...step,
    status: index === 0 ? 'processing' : 'pending',
  }));
}

export function useDestinationProcessing(): UseDestinationProcessingReturn {
  const [phase, setPhase] = useState<DestinationProcessingPhase>('processing');
  const [steps, setSteps] = useState<DestinationProcessingStep[]>(() =>
    buildInitialSteps(),
  );
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
    timeoutsRef.current = [];
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    setPhase('processing');
    setSteps(buildInitialSteps());
  }, [clearTimers]);

  useEffect(() => {
    clearTimers();
    setPhase('processing');
    setSteps(buildInitialSteps());

    const queue = [
      setTimeout(() => {
        setPhase('step_completed');
        setSteps((prev) =>
          prev.map((step, index) => {
            if (index === 0) return { ...step, status: 'completed' };
            if (index === 1) return { ...step, status: 'processing' };
            return step;
          }),
        );
      }, 1400),
      setTimeout(() => {
        setSteps((prev) =>
          prev.map((step, index) => {
            if (index === 1) return { ...step, status: 'completed' };
            if (index === 2) return { ...step, status: 'processing' };
            return step;
          }),
        );
      }, 2800),
      setTimeout(() => {
        setPhase('all_completed');
        setSteps((prev) =>
          prev.map((step, index) =>
            index === 2 ? { ...step, status: 'completed' } : step,
          ),
        );
      }, 4200),
    ];

    timeoutsRef.current = queue;

    return clearTimers;
  }, [clearTimers]);

  const allCompleted = useMemo(
    () =>
      phase === 'all_completed' &&
      steps.every((step) => step.status === 'completed'),
    [phase, steps],
  );

  return {
    phase,
    steps,
    allCompleted,
    reset,
  };
}
