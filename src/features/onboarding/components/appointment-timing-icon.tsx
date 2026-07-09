import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

import type { AppointmentTiming } from '@/features/onboarding/constants/appointmentCities';

import AfternoonIcon from '../../../../assets/onboarding/appointment-timing/afternoon.svg';
import AnytimeIcon from '../../../../assets/onboarding/appointment-timing/anytime.svg';
import MorningIcon from '../../../../assets/onboarding/appointment-timing/morning.svg';

const APPOINTMENT_TIMING_ICONS: Record<
  AppointmentTiming,
  ComponentType<SvgProps>
> = {
  morning: MorningIcon,
  afternoon: AfternoonIcon,
  anytime: AnytimeIcon,
};

type AppointmentTimingIconProps = {
  timing: AppointmentTiming;
  size?: number;
};

export function AppointmentTimingIcon({
  timing,
  size = 32,
}: AppointmentTimingIconProps) {
  const Icon = APPOINTMENT_TIMING_ICONS[timing];

  return <Icon width={size} height={size} />;
}
