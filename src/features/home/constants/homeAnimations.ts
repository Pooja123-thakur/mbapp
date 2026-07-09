export const HOME_LOTTIE_ANIMATIONS = {
  travelDocumentsCollage: require('../../../../assets/animations/home/travel-documents-collage.json'),
  taskChecklist: require('../../../../assets/animations/home/task-checklist.json'),
} as const;

export type HomeLottieAnimationKey = keyof typeof HOME_LOTTIE_ANIMATIONS;
