export function sanitizePassportNumber(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, '');
}

export const PASSPORT_NUMBER_PATTERN = /^[a-zA-Z0-9]+$/;
