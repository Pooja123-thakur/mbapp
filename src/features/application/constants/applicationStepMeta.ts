export const APPLICATION_IMPLEMENTED_STEPS = 7;

export const APPLICATION_STEP_META = [
  {
    stepSubtitle: 'Personal Information',
    nextAction: 'Complete identity & contact details',
    progressPercent: 4,
    primaryLabel: 'Continue visa History',
  },
  {
    stepSubtitle: 'Passport',
    nextAction: 'Review passport & add Schengen visa history',
    progressPercent: 18,
    primaryLabel: 'Continue to Work&Funds',
  },
  {
    stepSubtitle: 'Employment & Funding',
    nextAction: 'Provide employment & funding info',
    progressPercent: 33,
    primaryLabel: 'Continue to Trip Details',
  },
  {
    stepSubtitle: 'Travel Plan',
    nextAction: 'Add accommodation details',
    progressPercent: 41,
    primaryLabel: 'Continue to Stay & Contacts',
  },
  {
    stepSubtitle: 'Stay & Contacts',
    nextAction: 'Add accommodation details',
    progressPercent: 61,
    primaryLabel: 'Continue to Documents',
  },
  {
    stepSubtitle: 'Documents',
    nextAction: 'Upload Required Supporting Document',
    progressPercent: 75,
    primaryLabel: 'Continue to Review',
  },
  {
    stepSubtitle: 'Review',
    nextAction: 'Review application before submit',
    progressPercent: 98,
    primaryLabel: 'Fix 2 Issues First',
  },
] as const;

export const APPLICATION_HOME_STEP_META = [
  {
    currentStep: 1,
    progressPercent: 14,
    actionTitle: 'About You',
    estimatedMinutes: 8,
  },
  {
    currentStep: 2,
    progressPercent: 18,
    actionTitle: 'Passport',
    estimatedMinutes: 5,
  },
  {
    currentStep: 3,
    progressPercent: 33,
    actionTitle: 'Work & Funds',
    estimatedMinutes: 6,
  },
  {
    currentStep: 4,
    progressPercent: 41,
    actionTitle: 'Trip Details',
    estimatedMinutes: 4,
  },
  {
    currentStep: 5,
    progressPercent: 61,
    actionTitle: 'Stay & Contacts',
    estimatedMinutes: 5,
  },
  {
    currentStep: 6,
    progressPercent: 75,
    actionTitle: 'Documents',
    estimatedMinutes: 4,
  },
  {
    currentStep: 7,
    progressPercent: 98,
    actionTitle: 'Review',
    estimatedMinutes: 3,
  },
] as const;
