import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

import type { HomeIconName } from '@/features/home/constants/homeIcons';

import AppointmentDateIcon from '../../../../assets/home/icons/appointment-date.svg';
import AppointmentLocationIcon from '../../../../assets/home/icons/appointment-location.svg';
import CalendarIcon from '../../../../assets/home/icons/calendar.svg';
import CoverLetterEmailIcon from '../../../../assets/home/icons/cover-letter-email.svg';
import DocumentReadinessIcon from '../../../../assets/home/icons/document-readiness.svg';
import HotelIcon from '../../../../assets/home/icons/hotel.svg';
import PassportUploadIcon from '../../../../assets/home/icons/passport-upload.svg';
import SlotAlertIcon from '../../../../assets/home/icons/slot-alert.svg';
import TravelFlightIcon from '../../../../assets/home/icons/travel-flight.svg';
import TravelInsuranceIcon from '../../../../assets/home/icons/travel-insurance.svg';
import UploadActionIcon from '../../../../assets/home/icons/upload-action.svg';
import VisaDocumentIcon from '../../../../assets/home/icons/visa-document.svg';

export const HOME_ICON_MAP = {
  calendar: CalendarIcon,
  'passport-upload': PassportUploadIcon,
  'upload-action': UploadActionIcon,
  'document-readiness': DocumentReadinessIcon,
  'slot-alert': SlotAlertIcon,
  'appointment-date': AppointmentDateIcon,
  'appointment-location': AppointmentLocationIcon,
  'travel-flight': TravelFlightIcon,
  hotel: HotelIcon,
  'travel-insurance': TravelInsuranceIcon,
  'visa-document': VisaDocumentIcon,
  'cover-letter-email': CoverLetterEmailIcon,
} as const satisfies Record<HomeIconName, ComponentType<SvgProps>>;

type HomeIconProps = {
  name: HomeIconName;
  size?: number;
  width?: number;
  height?: number;
  color?: string;
};

export function HomeIcon({
  name,
  size = 24,
  width,
  height,
  color,
}: HomeIconProps) {
  const Icon = HOME_ICON_MAP[name];

  return <Icon color={color} height={height ?? size} width={width ?? size} />;
}

export type { HomeIconName } from '@/features/home/constants/homeIcons';
