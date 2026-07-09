export const DOCS_SCREEN_BACKGROUND = '#FBFBFB';

export type DocsApplicationItem = {
  id: string;
  countryName: string;
  alpha2: string;
  applicationId: string;
  progressPercent: number;
  currentStep: number;
  totalSteps: number;
  durationLabel: string;
};

export const DOCS_READINESS = {
  scorePercent: 24,
  uploadedLabel: '5/21 uploaded',
  missingLabel: '4 required missing',
  completed: 2,
  inReview: 3,
  pending: 16,
} as const;

export const DOCS_APPLICATIONS: DocsApplicationItem[] = [
  {
    id: 'spain',
    countryName: 'Spain',
    alpha2: 'ES',
    applicationId: 'FR-245891',
    progressPercent: 86,
    currentStep: 6,
    totalSteps: 7,
    durationLabel: 'Takes - 3min',
  },
  {
    id: 'switzerland',
    countryName: 'Switzerland',
    alpha2: 'CH',
    applicationId: 'FR-245891',
    progressPercent: 86,
    currentStep: 6,
    totalSteps: 7,
    durationLabel: 'Takes - 3min',
  },
];
