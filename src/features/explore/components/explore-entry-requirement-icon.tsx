import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

import type { EntryRequirementIconId } from '@/features/explore/constants/exploreHomeData';

import EVisaIcon from '../../../../assets/explore/entry-requirements/e-visa.svg';
import TransitVisaIcon from '../../../../assets/explore/entry-requirements/transit-visa.svg';
import VisaFreeIcon from '../../../../assets/explore/entry-requirements/visa-free.svg';
import VisaOnArrivalIcon from '../../../../assets/explore/entry-requirements/visa-on-arrival.svg';
import VisaRequiredIcon from '../../../../assets/explore/entry-requirements/visa-required.svg';

const ENTRY_REQUIREMENT_ICONS: Record<
  EntryRequirementIconId,
  ComponentType<SvgProps>
> = {
  'visa-free': VisaFreeIcon,
  'visa-required': VisaRequiredIcon,
  'e-visa': EVisaIcon,
  transit: TransitVisaIcon,
  'visa-on-arrival': VisaOnArrivalIcon,
};

type ExploreEntryRequirementIconProps = {
  iconId: EntryRequirementIconId;
  size?: number;
};

export function ExploreEntryRequirementIcon({
  iconId,
  size = 50,
}: ExploreEntryRequirementIconProps) {
  const Icon = ENTRY_REQUIREMENT_ICONS[iconId];

  return <Icon width={size} height={size} />;
}
