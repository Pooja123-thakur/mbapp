import { useRouter } from 'expo-router';
import { type FC, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import { Button } from '@/components/ui/button';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { OnboardingOptionCard } from '@/features/onboarding/components/onboarding-option-card';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import type { TravelPurpose } from '@/features/onboarding/types/visaDetails';

import BusinessIllustration from '../../../../assets/onboarding/purpose-of-travel/business.svg';
import StudyIllustration from '../../../../assets/onboarding/purpose-of-travel/study.svg';
import TourismIllustration from '../../../../assets/onboarding/purpose-of-travel/tourism.svg';
import TransitIllustration from '../../../../assets/onboarding/purpose-of-travel/transit.svg';

type TravelPurposeOption = TravelPurpose;

const PURPOSE_ILLUSTRATION_SIZE = 40;

const TRAVEL_PURPOSE_OPTIONS: {
  key: TravelPurposeOption;
  title: string;
  subtitle: string;
  Illustration: FC<SvgProps>;
}[] = [
  {
    key: 'tourism',
    title: 'Tourism',
    subtitle: 'Holiday & Leisure',
    Illustration: TourismIllustration,
  },
  {
    key: 'business',
    title: 'Business',
    subtitle: 'Meetings/conferences',
    Illustration: BusinessIllustration,
  },
  {
    key: 'study',
    title: 'Study',
    subtitle: 'University or courses',
    Illustration: StudyIllustration,
  },
  {
    key: 'transit',
    title: 'Transit',
    subtitle: 'Layover or connecting flight',
    Illustration: TransitIllustration,
  },
];

export function PurposeOfTravelScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { finishOnboarding } = useAuthNavigation();
  const { isVisaPrep, purposeOfTravel } = useOnboardingFlowConfig();
  const setTravelPurpose = useOnboardingStore(
    (state) => state.setTravelPurpose,
  );
  const [purpose, setPurpose] = useState<TravelPurposeOption | null>(null);

  const contentWidth = Math.min(width - 32, 420);
  const gridGap = 12;
  const cardWidth = Math.floor((contentWidth - gridGap) / 2);

  return (
    <OnboardingShell
      title="What is your primary purpose of travel?"
      subtitle="Select the option that best matches your main reason for travelling."
      subtitleClassName="text-[15px] leading-6 text-[#737780]"
      backgroundColor="#FFFFFF"
      stepLabel={purposeOfTravel.stepLabel}
      currentStep={purposeOfTravel.currentStep}
      totalSteps={purposeOfTravel.totalSteps}
      footerPinnedToBottom
      onBack={() => router.back()}
      onSkip={
        isVisaPrep
          ? () => router.push('/onboarding/upload-passport')
          : finishOnboarding
      }
      footer={
        <Button
          label="Continue"
          variant="primary"
          disabled={purpose == null}
          onPress={() => {
            if (!purpose) {
              return;
            }

            setTravelPurpose(purpose);

            if (isVisaPrep) {
              router.push('/onboarding/destination');
              return;
            }

            router.push('/onboarding/destination-processing');
          }}
        />
      }
    >
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          rowGap: gridGap,
          columnGap: gridGap,
        }}
      >
        {TRAVEL_PURPOSE_OPTIONS.map((option) => {
          const Illustration = option.Illustration;

          return (
            <OnboardingOptionCard
              key={option.key}
              layout="stacked"
              title={option.title}
              subtitle={option.subtitle}
              selected={purpose === option.key}
              showSelectionIndicator={false}
              illustration={
                <Illustration
                  width={PURPOSE_ILLUSTRATION_SIZE}
                  height={PURPOSE_ILLUSTRATION_SIZE}
                />
              }
              style={{ width: cardWidth }}
              onPress={() => setPurpose(option.key)}
            />
          );
        })}
      </View>
    </OnboardingShell>
  );
}
