import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import {
  useCountries,
  useFilteredCountries,
} from '@/features/onboarding/hooks/useCountries';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import type { Country } from '@/features/onboarding/types/country';

function SectionTitle({ title, suffix }: { title: string; suffix: string }) {
  return (
    <Text className="mb-3 text-[15px] text-ink">
      <Text className="font-bold text-ink">{title}</Text>
      <Text className="text-[#8c95ac]">{suffix}</Text>
    </Text>
  );
}

function CountrySelectCard({
  country,
  placeholder,
  loading,
  onPress,
}: {
  country: Country | null;
  placeholder: string;
  loading?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center justify-between rounded-2xl border border-[#d7def4] bg-white px-4 py-3.5 active:bg-[#f8faff]"
    >
      <View className="flex-row items-center gap-3">
        {country ? <CountryFlag alpha2={country.alpha2} size="md" /> : null}
        <Text
          className={
            country
              ? 'text-[15px] font-medium text-ink'
              : 'text-[15px] font-medium text-[#8c95ac]'
          }
        >
          {country ? country.name : placeholder}
        </Text>
      </View>
      {loading ? (
        <ActivityIndicator size="small" color="#386EFF" />
      ) : (
        <Ionicons name="chevron-forward" size={18} color="#9aa6c7" />
      )}
    </Pressable>
  );
}

function SelectedPassportCountryCard({
  country,
  onRemove,
}: {
  country: Country;
  onRemove: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between rounded-2xl border border-[#e8ecf4] bg-white px-4 py-3.5">
      <View className="min-w-0 flex-1 flex-row items-center gap-3">
        <CountryFlag alpha2={country.alpha2} size="md" />
        <Text
          className="flex-shrink text-[15px] font-medium text-ink"
          numberOfLines={1}
        >
          {country.name}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${country.name}`}
        onPress={onRemove}
        hitSlop={6}
        className="ml-3 h-10 w-10 items-center justify-center rounded-xl bg-[#fde8ec] active:bg-[#fcd9e0]"
      >
        <Ionicons name="trash-outline" size={18} color="#e53955" />
      </Pressable>
    </View>
  );
}

export function SetupProfileScreen() {
  const router = useRouter();
  const { finishOnboarding } = useAuthNavigation();
  const { isVisaPrep, setupProfile } = useOnboardingFlowConfig();
  const passportCountries = useOnboardingStore(
    (state) => state.passportCountries,
  );
  const residenceCountry = useOnboardingStore(
    (state) => state.residenceCountry,
  );
  const setPassportCountries = useOnboardingStore(
    (state) => state.setPassportCountries,
  );
  const setResidenceCountry = useOnboardingStore(
    (state) => state.setResidenceCountry,
  );

  const primaryPassportCountry = passportCountries[0] ?? null;

  const [sameCountry, setSameCountry] = useState(
    Boolean(
      primaryPassportCountry &&
      residenceCountry &&
      primaryPassportCountry.alpha2 === residenceCountry.alpha2,
    ),
  );
  const [passportPickerOpen, setPassportPickerOpen] = useState(false);
  const [residencePickerOpen, setResidencePickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    data: countries,
    isLoading: countriesLoading,
    isError: countriesError,
    refetch: refetchCountries,
  } = useCountries();

  const filteredCountries = useFilteredCountries(countries, searchQuery);

  const canContinue =
    passportCountries.length > 0 && (sameCountry || Boolean(residenceCountry));

  const openPassportPicker = () => {
    setSearchQuery('');
    setPassportPickerOpen(true);
  };

  const openResidencePicker = () => {
    setSearchQuery('');
    setResidencePickerOpen(true);
  };

  const handlePassportCountriesConfirm = (countries: Country[]) => {
    if (countries.length === 0) {
      return;
    }

    setPassportCountries(countries);

    if (sameCountry) {
      setResidenceCountry(countries[0]);
    }

    setPassportPickerOpen(false);
  };

  const removePassportCountry = (country: Country) => {
    const nextCountries = passportCountries.filter(
      (item) => item.alpha2 !== country.alpha2,
    );
    setPassportCountries(nextCountries);

    if (sameCountry) {
      setResidenceCountry(nextCountries[0] ?? null);
    }
  };

  const handleResidenceCountryPick = (country: Country) => {
    setResidenceCountry(country);
    setResidencePickerOpen(false);
  };

  const toggleSameCountry = () => {
    const nextValue = !sameCountry;
    setSameCountry(nextValue);

    if (nextValue && primaryPassportCountry) {
      setResidenceCountry(primaryPassportCountry);
      return;
    }

    if (!nextValue) {
      setResidenceCountry(null);
    }
  };

  return (
    <OnboardingShell
      title="Where are you applying from?"
      subtitle="This helps us show the right visa options for your profile."
      subtitleClassName="text-[15px] leading-6 text-[#737780]"
      stepLabel={setupProfile.stepLabel}
      currentStep={setupProfile.currentStep}
      totalSteps={setupProfile.totalSteps}
      footerTopGap={20}
      onBack={() => router.back()}
      onSkip={
        isVisaPrep
          ? () => router.push('/onboarding/upload-passport')
          : finishOnboarding
      }
      footer={
        <Button
          label="Save & Continue"
          variant="primary"
          disabled={!canContinue}
          onPress={() => router.push('/onboarding/purpose-of-travel')}
        />
      }
    >
      <View className="gap-6">
        <View>
          <SectionTitle title="Passport" suffix=" (Citizenship)" />
          <View className="gap-3">
            {passportCountries.length === 0 ? (
              <CountrySelectCard
                country={null}
                placeholder="Select passport country"
                loading={countriesLoading}
                onPress={openPassportPicker}
              />
            ) : (
              <>
                {passportCountries.map((country) => (
                  <SelectedPassportCountryCard
                    key={country.alpha2}
                    country={country}
                    onRemove={() => removePassportCountry(country)}
                  />
                ))}

                <Pressable
                  accessibilityRole="button"
                  onPress={openPassportPicker}
                  className="flex-row items-center gap-2 rounded-2xl border border-dashed border-[#9eb8ff] bg-[#f3f7ff] px-4 py-3.5 active:bg-[#e8f0ff]"
                >
                  <View className="h-5 w-5 items-center justify-center rounded-full border border-[#386EFF]">
                    <Ionicons name="add" size={14} color="#386EFF" />
                  </View>
                  <Text className="text-[15px] font-medium text-[#386EFF]">
                    Add another Citizenship
                  </Text>
                </Pressable>
              </>
            )}

            {countriesError ? (
              <Text className="text-sm text-[#8a2f45]">
                Could not load countries from the backend. Please retry from the
                selector.
              </Text>
            ) : null}
          </View>
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: sameCountry }}
          onPress={toggleSameCountry}
          className="flex-row items-center justify-between"
        >
          <Text className="flex-1 pr-4 text-[15px] text-[#8c95ac]">
            I currently live in the same country
          </Text>
          <View
            className={
              sameCountry
                ? 'h-8 w-14 rounded-full bg-brand-500 p-1'
                : 'h-8 w-14 rounded-full bg-[#d9e3f9] p-1'
            }
          >
            <View
              className={
                sameCountry
                  ? 'h-6 w-6 self-end rounded-full bg-white'
                  : 'h-6 w-6 rounded-full bg-white'
              }
            />
          </View>
        </Pressable>

        {!sameCountry ? (
          <View>
            <SectionTitle title="Current Residence" suffix=" (Citizenship)" />
            <Text className="mb-3 text-[14px] text-[#8c95ac]">
              Where do you currently live?
            </Text>
            <CountrySelectCard
              country={residenceCountry}
              placeholder="Select country"
              loading={countriesLoading}
              onPress={openResidencePicker}
            />
          </View>
        ) : null}
      </View>

      <CountrySelectorModal
        visible={passportPickerOpen}
        title="Select your Citizenship"
        variant="passport"
        selectionMode="multiple"
        selectedCountries={passportCountries}
        countries={filteredCountries}
        loading={countriesLoading}
        errorMessage={
          countriesError ? 'Failed to load countries from backend API.' : null
        }
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onConfirmCountries={handlePassportCountriesConfirm}
        minSelection={1}
        onClose={() => setPassportPickerOpen(false)}
        onRetry={() => {
          void refetchCountries();
        }}
      />

      <CountrySelectorModal
        visible={residencePickerOpen}
        title="Select your Residence"
        variant="residence"
        selectedCountry={residenceCountry}
        countries={filteredCountries}
        loading={countriesLoading}
        errorMessage={
          countriesError ? 'Failed to load countries from backend API.' : null
        }
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSelectCountry={handleResidenceCountryPick}
        onClearCountry={() => setResidenceCountry(null)}
        onClose={() => setResidencePickerOpen(false)}
        onRetry={() => {
          void refetchCountries();
        }}
      />
    </OnboardingShell>
  );
}
