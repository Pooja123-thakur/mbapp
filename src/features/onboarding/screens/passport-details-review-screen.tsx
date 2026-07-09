import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, type FieldErrors, useForm } from 'react-hook-form';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import {
  useCountries,
  useFilteredCountries,
} from '@/features/onboarding/hooks/useCountries';
import {
  passportDetailsReviewSchema,
  type PassportDetailsReviewValues,
} from '@/features/onboarding/schemas/passport-details-review.schema';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { usePassportOcrStore } from '@/features/onboarding/store/passportOcrStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import type { Country } from '@/features/onboarding/types/country';
import { mapExtractedPassportData } from '@/features/onboarding/utils/passportAutofillMapping';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import { zodResolver } from '@/lib/form';

const REVIEW_FIELD_ORDER = [
  'firstName',
  'middleName',
  'lastName',
  'nationality',
  'passportNumber',
] as const;

type ReviewFieldName = (typeof REVIEW_FIELD_ORDER)[number];

function ReviewDisplayField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-[12px] font-semibold uppercase tracking-[0.04em] text-[#8c95ac]">
        {label}
      </Text>
      <View className="min-h-[48px] justify-center rounded-xl border border-[#e8ecf5] bg-[#f4f6fa] px-4 py-3">
        <Text className="text-[16px] font-semibold text-[#1a1a2e]">
          {value.trim().length > 0 ? value : '—'}
        </Text>
      </View>
    </View>
  );
}

function ReviewDisplayNationality({ value }: { value: Country | null }) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-[12px] font-semibold uppercase tracking-[0.04em] text-[#8c95ac]">
        Nationality
      </Text>
      <View className="min-h-[48px] flex-row items-center rounded-xl border border-[#e8ecf5] bg-[#f4f6fa] px-4 py-3">
        {value ? (
          <>
            <CountryFlag alpha2={value.alpha2} size="sm" />
            <Text className="ml-3 text-[16px] font-semibold text-[#1a1a2e]">
              {value.name}
            </Text>
          </>
        ) : (
          <Text className="text-[16px] font-semibold text-[#c0c7d6]">—</Text>
        )}
      </View>
    </View>
  );
}

function ReviewTextField({
  label,
  value,
  onChange,
  onBlur,
  errorMessage,
  placeholder,
  inputRef,
  editable = true,
  leftIcon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  errorMessage?: string;
  placeholder: string;
  inputRef?: React.RefObject<TextInput | null>;
  editable?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View className="mb-4">
      <Text className="mb-2 text-[15px] font-bold text-[#1a1a2e]">{label}</Text>
      <View
        className="min-h-[52px] flex-row items-center rounded-2xl border px-4"
        style={{
          borderColor: errorMessage
            ? '#e06a6a'
            : focused
              ? '#386EFF'
              : '#c9d6f5',
          backgroundColor: '#ffffff',
        }}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color="#9aa3b7"
            style={{ marginRight: 10 }}
          />
        ) : null}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur();
          }}
          placeholder={placeholder}
          placeholderTextColor="#9aa3b7"
          editable={editable}
          className="flex-1 py-3 text-[15px] text-[#535a69]"
          selectTextOnFocus={editable}
        />
      </View>
      {errorMessage ? (
        <Text className="mt-1 text-xs text-[#bf4d4d]">{errorMessage}</Text>
      ) : null}
    </View>
  );
}

function NationalityField({
  value,
  onPress,
  errorMessage,
  editable = true,
}: {
  value: Country | null;
  onPress: () => void;
  errorMessage?: string;
  editable?: boolean;
}) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-[15px] font-bold text-[#1a1a2e]">
        Nationality
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={editable ? onPress : undefined}
        disabled={!editable}
        className="min-h-[52px] flex-row items-center rounded-2xl border px-4"
        style={{
          borderColor: errorMessage ? '#e06a6a' : '#c9d6f5',
          backgroundColor: '#ffffff',
        }}
      >
        {value ? (
          <View className="flex-row items-center gap-3">
            <CountryFlag alpha2={value.alpha2} size="sm" />
            <Text className="text-[15px] text-[#535a69]">{value.name}</Text>
          </View>
        ) : (
          <Text className="text-[15px] text-[#9aa3b7]">Select Nationality</Text>
        )}
        {editable ? (
          <Ionicons
            name="chevron-forward"
            size={16}
            color="#94a0bd"
            style={{ marginLeft: 'auto' }}
          />
        ) : null}
      </Pressable>
      {errorMessage ? (
        <Text className="mt-1 text-xs text-[#bf4d4d]">{errorMessage}</Text>
      ) : null}
    </View>
  );
}

type PassportDetailsReviewFormValues = Omit<
  PassportDetailsReviewValues,
  'nationality'
> & {
  nationality: Country | null;
};

export function PassportDetailsReviewScreen() {
  const router = useRouter();
  const { finishOnboarding } = useAuthNavigation();
  const flow = useOnboardingStore((s) => s.flow);
  const isVisaPrep = flow === 'visa_preparation';
  const isSlotBooking = useSlotBookingStore((s) => s.isActive);
  const selectedSlotPackage = useSlotBookingStore((s) => s.selectedPackage);
  const ocrStatus = usePassportOcrStore((s) => s.status);
  const ocrMessage = usePassportOcrStore((s) => s.message);
  const extractedData = usePassportOcrStore((s) => s.extractedData);
  const uploadedImage = usePassportOcrStore((s) => s.uploadedImage);
  const clearPassportOcr = usePassportOcrStore((s) => s.clearPassportOcr);
  const setPrimaryTraveller = useVisaApplicationStore(
    (s) => s.setPrimaryTraveller,
  );

  const firstNameRef = useRef<TextInput | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const fieldOffsets = useRef<Partial<Record<ReviewFieldName, number>>>({});
  const [nationalityPickerVisible, setNationalityPickerVisible] =
    useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [draftValues, setDraftValues] =
    useState<PassportDetailsReviewFormValues | null>(null);

  const {
    data: countries,
    isLoading: countriesLoading,
    isError: countriesError,
    refetch: refetchCountries,
  } = useCountries();
  const filteredCountries = useFilteredCountries(countries, countrySearchQuery);

  const mapped = useMemo(
    () => mapExtractedPassportData(extractedData),
    [extractedData],
  );

  const initialNationality = useMemo(() => {
    const normalized = mapped.nationality.trim().toLowerCase();
    if (!normalized || !countries?.length) return null;
    return (
      countries.find(
        (c) =>
          c.name.toLowerCase() === normalized ||
          c.alpha2.toLowerCase() === normalized,
      ) ??
      countries.find(
        (c) =>
          c.name.toLowerCase().includes('england') &&
          normalized.includes('brit'),
      ) ??
      null
    );
  }, [countries, mapped.nationality]);

  const form = useForm<PassportDetailsReviewFormValues>({
    resolver: zodResolver(passportDetailsReviewSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      firstName: mapped.firstName || 'Rajesh',
      middleName: mapped.middleName || 'Prasad',
      lastName: mapped.lastName || 'Prasad',
      nationality: initialNationality,
      passportNumber: mapped.passportNumber || 'DY23840FRD',
    },
  });

  useEffect(() => {
    if (!initialNationality || form.getValues('nationality')) return;
    form.setValue('nationality', initialNationality, { shouldValidate: false });
  }, [form, initialNationality]);

  const hasConfidenceIssue =
    ocrStatus === 'low_confidence' || ocrStatus === 'failed';

  const persistPrimaryTraveller = (values: PassportDetailsReviewFormValues) => {
    if (!values.nationality) return;

    setPrimaryTraveller({
      firstName: values.firstName,
      lastName: values.lastName || values.middleName || values.firstName,
      passportNumber: values.passportNumber,
      nationality: values.nationality,
    });
  };

  const isFieldEditable = isEditing || !isVisaPrep;
  const isReviewMode = isVisaPrep && !isEditing;

  const registerFieldOffset =
    (name: ReviewFieldName) =>
    (event: { nativeEvent: { layout: { y: number } } }) => {
      fieldOffsets.current[name] = event.nativeEvent.layout.y;
    };

  const scrollToFirstError = (
    errors: FieldErrors<PassportDetailsReviewFormValues>,
  ) => {
    const firstField = REVIEW_FIELD_ORDER.find((name) => errors[name]);
    if (!firstField) return;

    const offset = fieldOffsets.current[firstField];
    if (offset == null) return;

    scrollRef.current?.scrollTo({
      y: Math.max(0, offset - 24),
      animated: true,
    });
  };

  const handleInvalidSubmit = (
    errors: FieldErrors<PassportDetailsReviewFormValues>,
  ) => {
    if (isVisaPrep && !isEditing) {
      setDraftValues(form.getValues());
      setIsEditing(true);
    }

    setTimeout(
      () => scrollToFirstError(errors),
      isVisaPrep && !isEditing ? 180 : 0,
    );
  };

  const handleContinue = form.handleSubmit((values) => {
    if (!values.nationality) return;

    if (isSlotBooking) {
      persistPrimaryTraveller(values);

      if (selectedSlotPackage === 'appointment_slot') {
        router.push('/onboarding/prepare-visa-appointment');
        return;
      }

      router.push('/onboarding/whos-traveling');
      return;
    }

    if (isVisaPrep) {
      persistPrimaryTraveller(values);
      router.push('/onboarding/whos-traveling');
      return;
    }

    finishOnboarding();
  }, handleInvalidSubmit);

  const handleSaveAndContinue = form.handleSubmit((values) => {
    setIsEditing(false);
    setDraftValues(null);
    if (isVisaPrep && values.nationality) {
      persistPrimaryTraveller(values);
    }
  }, handleInvalidSubmit);

  const handleCancelEdit = () => {
    if (draftValues) {
      form.reset(draftValues);
    }
    setIsEditing(false);
    setDraftValues(null);
  };

  const handleStartEdit = () => {
    setDraftValues(form.getValues());
    setIsEditing(true);
    setTimeout(() => {
      firstNameRef.current?.focus();
    }, 100);
  };

  return (
    <SafeAreaView
      className="flex-1 bg-white"
      edges={['top', 'left', 'right', 'bottom']}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-1 px-5 pt-4">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            hitSlop={10}
            className="h-10 w-10 items-center justify-center rounded-full bg-[#eef2ff]"
          >
            <Ionicons name="arrow-back" size={18} color="#5b6bff" />
          </Pressable>

          <ScrollView
            ref={scrollRef}
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingTop: 18, paddingBottom: 16 }}
          >
            {isVisaPrep ? (
              <View
                className="mb-5 rounded-2xl px-4 py-4"
                style={{
                  backgroundColor: isEditing ? '#eef3ff' : '#edf9f0',
                  borderWidth: 1,
                  borderColor: isEditing ? '#b8ccff' : '#b8e6c6',
                }}
              >
                <View className="flex-row items-start gap-3">
                  <View
                    className="h-8 w-8 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: isEditing ? '#386EFF' : '#1f9d55',
                    }}
                  >
                    <Ionicons
                      name={isEditing ? 'create-outline' : 'checkmark'}
                      size={18}
                      color="#fff"
                    />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="text-[16px] font-bold"
                      style={{ color: isEditing ? '#2d5ce6' : '#176b3a' }}
                    >
                      {isEditing
                        ? 'Editing passport details'
                        : 'Passport scanned successfully'}
                    </Text>
                    <Text
                      className="mt-1 text-[13px] leading-5"
                      style={{ color: isEditing ? '#5c6478' : '#4d8b67' }}
                    >
                      {isEditing
                        ? 'Update any incorrect fields, then tap Save & Continue.'
                        : 'Review the extracted details below. Tap Edit if something looks wrong.'}
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <>
                <Text className="text-[36px] font-semibold leading-[42px] text-[#151821]">
                  We filled this for you
                </Text>
                <Text className="mt-2 text-[15px] leading-6 text-[#7b8294]">
                  You can change anything before continuing
                </Text>
              </>
            )}

            {hasConfidenceIssue ? (
              <View className="mt-5 rounded-xl border border-[#f0c9c9] bg-[#fff7f7] px-3 py-3">
                <Text className="text-[13px] leading-5 text-[#a04f4f]">
                  {ocrMessage ||
                    'We couldn’t clearly read your passport. Please upload a clearer image.'}
                </Text>
                <View className="mt-3 flex-row gap-2">
                  <Button
                    label="Retake photo"
                    variant="outline"
                    className="flex-1"
                    onPress={() => {
                      clearPassportOcr();
                      router.replace('/onboarding/upload-passport');
                    }}
                  />
                  <Button
                    label="Reupload file"
                    variant="primary"
                    className="flex-1"
                    onPress={() => {
                      clearPassportOcr();
                      router.replace('/onboarding/upload-passport');
                    }}
                  />
                </View>
              </View>
            ) : null}

            <View className="rounded-2xl p-4">
              {isReviewMode ? (
                <Text className="mb-4 text-[13px] font-medium text-[#8c95ac]">
                  Scanned details (read-only)
                </Text>
              ) : null}

              {uploadedImage ? (
                <View className="mb-5 overflow-hidden rounded-2xl border border-[#e8ecf5]">
                  <Image
                    source={{ uri: uploadedImage.uri }}
                    style={{ width: '100%', height: 180 }}
                    resizeMode="cover"
                  />
                </View>
              ) : null}

              <View onLayout={registerFieldOffset('firstName')}>
                <Controller
                  control={form.control}
                  name="firstName"
                  render={({ field, fieldState }) =>
                    isReviewMode ? (
                      <ReviewDisplayField
                        label="First Name"
                        value={field.value}
                      />
                    ) : (
                      <ReviewTextField
                        label="First Name"
                        placeholder="First Name"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        errorMessage={fieldState.error?.message}
                        inputRef={firstNameRef}
                        editable={isFieldEditable}
                        leftIcon="person-outline"
                      />
                    )
                  }
                />
              </View>

              <View onLayout={registerFieldOffset('middleName')}>
                <Controller
                  control={form.control}
                  name="middleName"
                  render={({ field, fieldState }) =>
                    isReviewMode ? (
                      <ReviewDisplayField
                        label="Middle Name"
                        value={field.value ?? ''}
                      />
                    ) : (
                      <ReviewTextField
                        label="Middle Name"
                        placeholder="Middle Name"
                        value={field.value ?? ''}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        errorMessage={fieldState.error?.message}
                        editable={isFieldEditable}
                      />
                    )
                  }
                />
              </View>

              <View onLayout={registerFieldOffset('lastName')}>
                <Controller
                  control={form.control}
                  name="lastName"
                  render={({ field, fieldState }) =>
                    isReviewMode ? (
                      <ReviewDisplayField
                        label="Last Name"
                        value={field.value}
                      />
                    ) : (
                      <ReviewTextField
                        label="Last Name"
                        placeholder="Last Name"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        errorMessage={fieldState.error?.message}
                        editable={isFieldEditable}
                      />
                    )
                  }
                />
              </View>

              <View onLayout={registerFieldOffset('nationality')}>
                <Controller
                  control={form.control}
                  name="nationality"
                  render={({ field, fieldState }) =>
                    isReviewMode ? (
                      <ReviewDisplayNationality value={field.value} />
                    ) : (
                      <NationalityField
                        value={field.value}
                        errorMessage={fieldState.error?.message}
                        editable={isFieldEditable}
                        onPress={() => {
                          setCountrySearchQuery('');
                          setNationalityPickerVisible(true);
                        }}
                      />
                    )
                  }
                />
              </View>

              <View onLayout={registerFieldOffset('passportNumber')}>
                <Controller
                  control={form.control}
                  name="passportNumber"
                  render={({ field, fieldState }) =>
                    isReviewMode ? (
                      <ReviewDisplayField
                        label="Passport Number"
                        value={field.value}
                      />
                    ) : (
                      <ReviewTextField
                        label="Passport Number"
                        placeholder="Passport Number"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        errorMessage={fieldState.error?.message}
                        editable={isFieldEditable}
                      />
                    )
                  }
                />
              </View>
            </View>
          </ScrollView>

          <View className="border-t border-[#e8edf8] pb-3 pt-3">
            {isVisaPrep ? (
              isEditing ? (
                <View className="flex-row gap-3">
                  <Button
                    label="Cancel"
                    variant="outline"
                    className="flex-1"
                    onPress={handleCancelEdit}
                  />
                  <Button
                    label="Save & Continue"
                    variant="primary"
                    className="flex-1"
                    onPress={() => void handleSaveAndContinue()}
                  />
                </View>
              ) : (
                <View className="gap-3">
                  <Button
                    label="Edit"
                    variant="outline"
                    rightIcon="create-outline"
                    rightIconColor="#386EFF"
                    onPress={handleStartEdit}
                  />
                  <Button
                    label="Continue to add Traveller Details"
                    variant="primary"
                    onPress={() => void handleContinue()}
                  />
                </View>
              )
            ) : (
              <View className="flex-row gap-2">
                <Button
                  label="Edit"
                  variant="outline"
                  className="flex-1"
                  rightIcon="create-outline"
                  rightIconColor="#386EFF"
                  onPress={handleStartEdit}
                />
                <Button
                  label="Looks Good"
                  variant="primary"
                  className="flex-1"
                  onPress={() => void handleContinue()}
                />
              </View>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>

      <CountrySelectorModal
        visible={nationalityPickerVisible}
        title="Select Nationality"
        selectedCountry={form.watch('nationality')}
        countries={filteredCountries}
        loading={countriesLoading}
        errorMessage={
          countriesError ? 'Failed to load countries from backend API.' : null
        }
        searchQuery={countrySearchQuery}
        onSearchQueryChange={setCountrySearchQuery}
        onSelectCountry={(country) => {
          form.setValue('nationality', country, { shouldValidate: true });
          setNationalityPickerVisible(false);
        }}
        onClose={() => setNationalityPickerVisible(false)}
        onRetry={() => {
          void refetchCountries();
        }}
      />
    </SafeAreaView>
  );
}
