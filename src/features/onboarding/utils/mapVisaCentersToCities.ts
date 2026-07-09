import type { AppointmentCity } from '@/features/onboarding/constants/appointmentCities';
import type { VisaCenterResponse } from '@/features/onboarding/types/visaDetails';

function formatEarliestLabel(earliestDate: string | null | undefined): string {
  if (!earliestDate) {
    return 'Check calendar for dates';
  }

  const parsed = new Date(`${earliestDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return 'Check calendar for dates';
  }

  const day = parsed.getDate();
  const month = parsed.toLocaleString('en-US', { month: 'short' });
  return `Next availability : ${day} ${month}`;
}

export function mapVisaCenterToAppointmentCity(
  center: VisaCenterResponse,
): AppointmentCity {
  const count = center.available_dates_count ?? 0;
  const status =
    count <= 0 ? 'unavailable' : count <= 5 ? 'limited' : 'available';

  return {
    id: String(center.id),
    name: center.city?.trim() || center.name,
    status,
    availabilityLabel:
      status === 'unavailable'
        ? 'No slot available'
        : status === 'limited'
          ? 'Limited Availability'
          : formatEarliestLabel(center.earliest_date),
    slots: count,
    icon: 'business-outline',
    iconBg:
      status === 'unavailable'
        ? '#fdecec'
        : status === 'limited'
          ? '#fff3e6'
          : '#e8f7ee',
    iconColor:
      status === 'unavailable'
        ? '#e74c3c'
        : status === 'limited'
          ? '#e67e22'
          : '#1f9d55',
    themeColor:
      status === 'unavailable'
        ? '#e74c3c'
        : status === 'limited'
          ? '#e67e22'
          : '#1f9d55',
  };
}

export function mapVisaCentersToAppointmentCities(
  centers: VisaCenterResponse[],
): AppointmentCity[] {
  return centers.map(mapVisaCenterToAppointmentCity);
}

/** Convert API `YYYY-MM-DD` list into the slot-day shape the calendar modal uses. */
export function mapAvailableDatesToSlotDays(
  availableDates: string[],
): { year: number; month: number; day: number; slots: number }[] {
  return availableDates
    .map((iso) => {
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
      if (!match) {
        return null;
      }

      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      if (
        !Number.isFinite(year) ||
        !Number.isFinite(month) ||
        !Number.isFinite(day)
      ) {
        return null;
      }

      return { year, month, day, slots: 1 };
    })
    .filter(
      (
        item,
      ): item is { year: number; month: number; day: number; slots: number } =>
        item != null,
    );
}
