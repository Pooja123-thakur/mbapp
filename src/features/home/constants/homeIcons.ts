export const HOME_ICON_NAMES = [
  'calendar',
  'passport-upload',
  'upload-action',
  'document-readiness',
  'slot-alert',
  'appointment-date',
  'appointment-location',
  'travel-flight',
  'hotel',
  'travel-insurance',
  'visa-document',
  'cover-letter-email',
] as const;

export type HomeIconName = (typeof HOME_ICON_NAMES)[number];
