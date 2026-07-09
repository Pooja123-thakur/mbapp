import {
  parseDateKey,
  toDateKey,
} from '@/features/onboarding/utils/formatTravelDateRange';

function isValidDateParts(year: number, month: number, day: number): boolean {
  const date = new Date(year, month, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month &&
    date.getDate() === day
  );
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatDateMaskFromDigits(digits: string): string {
  const normalized = digits.slice(0, 8);

  if (normalized.length <= 2) {
    return normalized;
  }

  if (normalized.length <= 4) {
    return `${normalized.slice(0, 2)}/${normalized.slice(2)}`;
  }

  return `${normalized.slice(0, 2)}/${normalized.slice(2, 4)}/${normalized.slice(4)}`;
}

export function dateKeyToMaskedDisplay(dateKey: string): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) {
    return '';
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = String(parsed.getFullYear());
  return `${day}/${month}/${year}`;
}

export function toMaskedPassportDateDisplay(value: string): string {
  if (!value) {
    return '';
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return dateKeyToMaskedDisplay(value);
  }

  return formatDateMaskFromDigits(digitsOnly(value));
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isMaskedDateAfter(masked: string, maxDate: Date): boolean {
  const parsed = parseMaskedPassportDate(masked);
  if (!parsed) {
    return false;
  }

  return startOfDay(parsed).getTime() > startOfDay(maxDate).getTime();
}

export function applyDateMaskFromInput(
  text: string,
  options?: { maxDate?: Date | null; previousValue?: string },
): string {
  const masked = formatDateMaskFromDigits(digitsOnly(text));

  if (options?.maxDate && isMaskedDateAfter(masked, options.maxDate)) {
    return options.previousValue ?? masked.slice(0, -1);
  }

  return masked;
}

export function parseMaskedPassportDate(value: string): Date | null {
  const digits = digitsOnly(value);
  if (digits.length !== 8) {
    return null;
  }

  const day = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4)) - 1;
  const year = Number(digits.slice(4, 8));

  if (!isValidDateParts(year, month, day)) {
    return null;
  }

  return new Date(year, month, day);
}

export function maskedPassportDateToDateKey(value: string): string | null {
  const parsed = parseMaskedPassportDate(value);
  return parsed ? toDateKey(parsed) : null;
}

/** @deprecated Use parseMaskedPassportDate */
export function parsePassportDateInput(value: string): Date | null {
  const masked = parseMaskedPassportDate(value);
  if (masked) {
    return masked;
  }

  return parseDateKey(value.trim());
}

/** @deprecated Use maskedPassportDateToDateKey */
export function normalizePassportDateInput(value: string): string {
  const fromMask = maskedPassportDateToDateKey(value);
  if (fromMask) {
    return fromMask;
  }

  const fromKey = parseDateKey(value.trim());
  return fromKey ? toDateKey(fromKey) : value.trim();
}
