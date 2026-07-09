const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatTravelDateRange(start: Date, end: Date): string {
  const startLabel = `${start.getDate()} ${MONTH_SHORT[start.getMonth()]}`;
  const endLabel = `${end.getDate()} ${MONTH_SHORT[end.getMonth()]}`;
  const year = end.getFullYear();

  if (
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth()
  ) {
    return `${start.getDate()} - ${endLabel} ${year}`;
  }

  return `${startLabel} - ${endLabel} ${year}`;
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(value: string): Date | null {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
}

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDisplayDate(dateKey: string | null | undefined): string {
  if (!dateKey) {
    return '—';
  }

  const date = parseDateKey(dateKey);
  if (!date) {
    return dateKey;
  }

  return `${date.getDate()} ${MONTH_LABELS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatTravelDateRangeWithDays(
  startKey: string | null,
  endKey: string | null,
): string {
  if (!startKey || !endKey) {
    return '15 Jun 2026 – 25 Jun 2026 (10 Days)';
  }

  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  if (!start || !end) {
    return `${startKey} – ${endKey}`;
  }

  const dayCount =
    Math.round(
      (startOfDay(end).getTime() - startOfDay(start).getTime()) /
        (1000 * 60 * 60 * 24),
    ) + 1;

  return `${formatDisplayDate(startKey)} – ${formatDisplayDate(endKey)} (${dayCount} Days)`;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getTripDurationDays(start: Date, end: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return (
    Math.round(
      (startOfDay(end).getTime() - startOfDay(start).getTime()) / msPerDay,
    ) + 1
  );
}

const MONTH_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatTripBannerDate(date: Date): string {
  return `${date.getDate()} ${MONTH_FULL[date.getMonth()]} ${date.getFullYear()}`;
}
