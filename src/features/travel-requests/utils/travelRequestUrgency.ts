export type NormalizeUrgencyInput = {
  urgencyHours: number | null;
  reservationUrgency?: string;
};

const BACKEND_RESERVATION_KEYS = new Set([
  'Normal',
  '6-hours',
  '6-hours-turnaround',
  'Urgent (6h)',
  '8-hours',
  '8-hours-turnaround',
  '12-hours',
  'Urgent (8h)',
  'Urgent (12h)',
]);

export function normalizeUrgencyForApi(input: NormalizeUrgencyInput): string {
  const raw = (input.reservationUrgency ?? '').trim();
  const hours = input.urgencyHours;

  if (raw && BACKEND_RESERVATION_KEYS.has(raw)) {
    return raw;
  }

  const lower = raw.toLowerCase();
  if (lower === 'standard' || lower === 'normal') {
    return 'Normal';
  }
  if (lower === '6 hours' || lower === '6hours') {
    return '6-hours';
  }
  if (
    lower === '8 hours' ||
    lower === '12 hours' ||
    lower === '8hours' ||
    lower === '12hours'
  ) {
    return '8-hours';
  }

  if (hours != null && hours > 0 && Number.isFinite(hours)) {
    if (hours <= 6) {
      return '6-hours';
    }
    if (hours <= 12) {
      return '8-hours';
    }
  }

  return raw || 'Normal';
}

export function normalizeTravelRequestUrgency(
  input: NormalizeUrgencyInput,
): string {
  const reservationKey = normalizeUrgencyForApi(input);
  const mapping: Record<string, string> = {
    Normal: 'Normal',
    '6-hours': '6 hours',
    '6-hours-turnaround': '6 hours',
    'Urgent (6h)': '6 hours',
    '8-hours': '8 hours',
    '8-hours-turnaround': '8 hours',
    '12-hours': '8 hours',
    'Urgent (8h)': '8 hours',
    'Urgent (12h)': '8 hours',
    '6 hours': '6 hours',
    '8 hours': '8 hours',
    standard: 'Normal',
  };
  return mapping[reservationKey] ?? 'Normal';
}
