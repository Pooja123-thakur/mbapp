import type { ApplicationStep } from '@/features/onboarding/components/visa-guide-application-steps';
import type { VisaApplicationStepResponse } from '@/features/onboarding/types/visaDetails';

const STEP_ICONS: ApplicationStep['icon'][] = [
  'clipboard-outline',
  'cloud-upload-outline',
  'calendar-outline',
  'document-text-outline',
  'checkmark-circle-outline',
];

export function mapApiApplicationSteps(
  steps: VisaApplicationStepResponse[],
): ApplicationStep[] {
  if (steps.length === 0) {
    return [];
  }

  return steps.map((step, index) => {
    const description =
      step.detail?.trim() ||
      step.bullets?.filter(Boolean).join(' ') ||
      step.tip?.trim() ||
      '';

    return {
      id: `api-step-${index}`,
      title: step.headline?.trim() || step.title?.trim() || `Step ${index + 1}`,
      description,
      icon: STEP_ICONS[index % STEP_ICONS.length],
      tone: index === steps.length - 1 ? 'success' : 'default',
    };
  });
}
