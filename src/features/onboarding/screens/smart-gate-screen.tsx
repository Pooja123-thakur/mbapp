import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { AuthModalHost } from '@/features/auth/components/modals/auth-modal-host';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';
import { CreateAccountPopup } from '@/features/onboarding/components/create-account-popup';
import { OnboardingOptionCard } from '@/features/onboarding/components/onboarding-option-card';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import {
  type OnboardingFlow,
  useOnboardingStore,
} from '@/features/onboarding/store/onboardingStore';
import {
  resetOnboardingProgress,
  resetOnboardingSession,
} from '@/features/onboarding/utils/resetOnboardingSession';

import ExploreDestinationsIllustration from '../../../../assets/onboarding/smart-gate/explore-destinations.svg';
import StartVisaPreparationIllustration from '../../../../assets/onboarding/smart-gate/start-visa-preparation.svg';

type SmartGateSelection = 'explore' | 'prepare';

function selectionFromFlow(flow: OnboardingFlow | null): SmartGateSelection {
  return flow === 'visa_preparation' ? 'prepare' : 'explore';
}

export function SmartGateScreen() {
  const router = useRouter();
  const { finishOnboarding } = useAuthNavigation();
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const openSignUp = useAuthModalStore((s) => s.openSignUp);
  const storedFlow = useOnboardingStore((s) => s.flow);
  const setFlow = useOnboardingStore((s) => s.setFlow);
  const [selection, setSelection] = useState<SmartGateSelection>(() =>
    selectionFromFlow(storedFlow),
  );
  const [createAccountVisible, setCreateAccountVisible] = useState(false);

  const cards = useMemo(
    () => [
      {
        key: 'explore' as const,
        title: 'Explore Destinations',
        subtitle: 'Help me choose the right country',
        illustration: (
          <ExploreDestinationsIllustration width={48} height={48} />
        ),
      },
      {
        key: 'prepare' as const,
        title: 'Start my visa preparation',
        subtitle: 'Guide me through the process',
        illustration: (
          <StartVisaPreparationIllustration width={48} height={48} />
        ),
      },
    ],
    [],
  );

  const proceedToVisaPreparation = useCallback(() => {
    if (storedFlow && storedFlow !== 'visa_preparation') {
      resetOnboardingProgress();
    }

    setFlow('visa_preparation');
    router.push('/onboarding/setup-profile');
  }, [router, setFlow, storedFlow]);

  const handleContinue = useCallback(() => {
    if (selection === 'prepare') {
      setCreateAccountVisible(true);
      return;
    }

    const nextFlow = 'explore';

    if (storedFlow && storedFlow !== nextFlow) {
      resetOnboardingProgress();
    }

    setFlow(nextFlow);
    router.push('/onboarding/setup-profile');
  }, [router, selection, setFlow, storedFlow]);

  const handleCreateAccount = useCallback(() => {
    setCreateAccountVisible(false);
    openSignUp();
  }, [openSignUp]);

  const handleContinueWithGoogle = useCallback(() => {
    setCreateAccountVisible(false);
    proceedToVisaPreparation();
  }, [proceedToVisaPreparation]);

  const handleSignIn = useCallback(() => {
    setCreateAccountVisible(false);
    openSignIn();
  }, [openSignIn]);

  return (
    <>
      <OnboardingShell
        title="What would you like help begin?"
        subtitle="Choose the option that best matches your travel goals."
        className="pt-1"
        onBack={() => {
          resetOnboardingSession();
          router.back();
        }}
        onSkip={finishOnboarding}
        footer={
          <Button
            label={
              selection === 'prepare'
                ? 'Start My Visa Process'
                : 'Setup my Profile'
            }
            variant="primary"
            rightIcon={selection === 'prepare' ? 'arrow-forward' : undefined}
            onPress={handleContinue}
          />
        }
      >
        <View className="gap-3">
          {cards.map((card) => (
            <OnboardingOptionCard
              key={card.key}
              title={card.title}
              subtitle={card.subtitle}
              illustration={card.illustration}
              selected={selection === card.key}
              onPress={() => {
                setSelection(card.key);
                setFlow(
                  card.key === 'prepare' ? 'visa_preparation' : 'explore',
                );
              }}
            />
          ))}
        </View>
      </OnboardingShell>

      <CreateAccountPopup
        visible={createAccountVisible}
        onClose={() => setCreateAccountVisible(false)}
        onCreateAccount={handleCreateAccount}
        onContinueWithGoogle={handleContinueWithGoogle}
        onSignIn={handleSignIn}
      />

      <AuthModalHost />
    </>
  );
}
