import { Ionicons } from '@expo/vector-icons';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Controller, type FieldErrors, useForm } from 'react-hook-form';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import { ProcessingRadialLoader } from '@/features/onboarding/components/processing-radial-loader';
import { SingleDateCalendarModal } from '@/features/onboarding/components/single-date-calendar-modal';
import {
  useCountries,
  useFilteredCountries,
} from '@/features/onboarding/hooks/useCountries';
import { passportDetailsEntrySchema } from '@/features/onboarding/schemas/passport-details-entry.schema';
import { usePassportOcrStore } from '@/features/onboarding/store/passportOcrStore';
import type { Country } from '@/features/onboarding/types/country';
import { toDateKey } from '@/features/onboarding/utils/formatTravelDateRange';
import { mapExtractedPassportData } from '@/features/onboarding/utils/passportAutofillMapping';
import {
  applyDateMaskFromInput,
  dateKeyToMaskedDisplay,
  parseMaskedPassportDate,
  parsePassportDateInput,
  toMaskedPassportDateDisplay,
} from '@/features/onboarding/utils/passportDateInput';
import { sanitizePassportNumber } from '@/features/onboarding/utils/passportNumberInput';
import { zodResolver } from '@/lib/form';

export type PassportDetailsEntryValues = {
  firstName: string;
  lastName: string;
  nationality: Country | null;
  passportNumber: string;
  dateOfBirth: string;
  validFrom: string;
  validTo: string;
};

export type PassportDetailsEntryFormHandle = {
  submit: () => void;
};

type EntryFieldName = keyof PassportDetailsEntryValues;

const FIELD_ORDER: EntryFieldName[] = [
  'firstName',
  'lastName',
  'passportNumber',
  'nationality',
  'dateOfBirth',
  'validFrom',
  'validTo',
];

type PassportDetailsEntryFormProps = {
  passportImageUri?: string | null;
  isProcessing?: boolean;
  autofillFromOcr?: boolean;
  scrollRef?: React.RefObject<ScrollView | null>;
  onScanPassport: () => void;
  onUploadFile: () => void;
  onSubmit: (values: PassportDetailsEntryValues) => void;
};

function EntryTextField({
  label,
  value,
  onChange,
  onBlur,
  errorMessage,
  placeholder,
  leftIcon,
  required,
  keyboardType,
  autoCapitalize,
  onLayout,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  errorMessage?: string;
  placeholder: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  required?: boolean;
  keyboardType?: 'default' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  onLayout?: (event: { nativeEvent: { layout: { y: number } } }) => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.fieldWrap} onLayout={onLayout}>
      <Text style={styles.fieldLabel}>
        {label}
        {required ? <Text style={styles.requiredMark}>*</Text> : null}
      </Text>
      <View
        style={[
          styles.fieldInputWrap,
          {
            borderColor: errorMessage
              ? '#e06a6a'
              : focused
                ? '#386EFF'
                : '#c9d6f5',
          },
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color="#9aa3b7"
            style={styles.fieldIcon}
          />
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur();
          }}
          placeholder={placeholder}
          placeholderTextColor="#9aa3b7"
          style={styles.fieldInput}
          keyboardType={keyboardType}
          autoCorrect={false}
          autoCapitalize={autoCapitalize ?? 'sentences'}
          multiline={false}
          numberOfLines={1}
          textAlignVertical="center"
        />
      </View>
      {errorMessage ? (
        <Text style={styles.fieldError}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}

function PassportDateField({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  required,
  errorMessage,
  calendarTitle,
  minDate,
  maxDate,
  onLayout,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  placeholder: string;
  required?: boolean;
  errorMessage?: string;
  calendarTitle?: string;
  minDate?: Date | null;
  maxDate?: Date | null;
  onLayout?: (event: { nativeEvent: { layout: { y: number } } }) => void;
}) {
  const [focused, setFocused] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);

  const displayValue = toMaskedPassportDateDisplay(value);
  const parsedDate = useMemo(
    () =>
      parseMaskedPassportDate(displayValue) ?? parsePassportDateInput(value),
    [displayValue, value],
  );

  const handleChange = (text: string) => {
    const nextValue = applyDateMaskFromInput(text, {
      maxDate,
      previousValue: value,
    });
    onChange(nextValue);
  };

  return (
    <>
      <View style={styles.fieldWrap} onLayout={onLayout}>
        <Text style={styles.fieldLabel}>
          {label}
          {required ? <Text style={styles.requiredMark}>*</Text> : null}
        </Text>
        <View
          style={[
            styles.fieldInputWrap,
            {
              borderColor: errorMessage
                ? '#e06a6a'
                : focused
                  ? '#386EFF'
                  : '#c9d6f5',
            },
          ]}
        >
          <TextInput
            value={displayValue}
            onChangeText={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              onBlur();
            }}
            placeholder={placeholder}
            placeholderTextColor="#9aa3b7"
            style={styles.fieldInput}
            keyboardType="numeric"
            maxLength={10}
            autoCorrect={false}
            autoCapitalize="none"
            multiline={false}
            numberOfLines={1}
            textAlignVertical="center"
            editable
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open calendar for ${label}`}
            onPress={() => setCalendarVisible(true)}
            hitSlop={6}
            style={styles.calendarButton}
          >
            <Ionicons name="calendar-outline" size={20} color="#386EFF" />
          </Pressable>
        </View>
        {errorMessage ? (
          <Text style={styles.fieldError}>{errorMessage}</Text>
        ) : null}
      </View>

      <SingleDateCalendarModal
        visible={calendarVisible}
        title={calendarTitle ?? label}
        initialDate={parsedDate}
        minDate={minDate}
        maxDate={maxDate}
        onClose={() => setCalendarVisible(false)}
        onConfirm={(date) => {
          onChange(dateKeyToMaskedDisplay(toDateKey(date)));
          setCalendarVisible(false);
        }}
      />
    </>
  );
}

function NationalityField({
  value,
  onPress,
  errorMessage,
  onLayout,
}: {
  value: Country | null;
  onPress: () => void;
  errorMessage?: string;
  onLayout?: (event: { nativeEvent: { layout: { y: number } } }) => void;
}) {
  return (
    <View style={styles.fieldWrap} onLayout={onLayout}>
      <Text style={styles.fieldLabel}>
        Nationality
        <Text style={styles.requiredMark}>*</Text>
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={[
          styles.fieldInputWrap,
          { borderColor: errorMessage ? '#e06a6a' : '#c9d6f5' },
        ]}
      >
        <View style={styles.nationalityContent}>
          {value ? (
            <>
              <CountryFlag alpha2={value.alpha2} size="sm" />
              <Text style={styles.nationalityText} numberOfLines={1}>
                {value.name}
              </Text>
            </>
          ) : (
            <Text style={styles.nationalityPlaceholder}>
              Select Nationality
            </Text>
          )}
        </View>
        <Ionicons name="chevron-down" size={18} color="#94a0bd" />
      </Pressable>
      {errorMessage ? (
        <Text style={styles.fieldError}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}

const EMPTY_VALUES: PassportDetailsEntryValues = {
  firstName: '',
  lastName: '',
  nationality: null,
  passportNumber: '',
  dateOfBirth: '',
  validFrom: '',
  validTo: '',
};

export const PassportDetailsEntryForm = forwardRef<
  PassportDetailsEntryFormHandle,
  PassportDetailsEntryFormProps
>(function PassportDetailsEntryForm(
  {
    passportImageUri,
    isProcessing = false,
    autofillFromOcr = false,
    scrollRef,
    onScanPassport,
    onUploadFile,
    onSubmit,
  },
  ref,
) {
  const extractedData = usePassportOcrStore((state) => state.extractedData);
  const fieldOffsets = useRef<Partial<Record<EntryFieldName, number>>>({});
  const {
    data: countries,
    isLoading: countriesLoading,
    isError: countriesError,
    refetch: refetchCountries,
  } = useCountries();
  const [nationalityPickerVisible, setNationalityPickerVisible] =
    useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState('');

  const filteredCountries = useFilteredCountries(countries, countrySearchQuery);
  const mapped = useMemo(
    () => mapExtractedPassportData(extractedData),
    [extractedData],
  );

  const resolvedNationality = useMemo(() => {
    const normalized = mapped.nationality.trim().toLowerCase();
    if (!normalized || !countries?.length) {
      return null;
    }

    return (
      countries.find(
        (country) =>
          country.name.toLowerCase() === normalized ||
          country.alpha2.toLowerCase() === normalized,
      ) ?? null
    );
  }, [countries, mapped.nationality]);

  const form = useForm<PassportDetailsEntryValues>({
    resolver: zodResolver(passportDetailsEntrySchema) as never,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: EMPTY_VALUES,
  });

  const registerFieldOffset =
    (name: EntryFieldName) =>
    (event: { nativeEvent: { layout: { y: number } } }) => {
      fieldOffsets.current[name] = event.nativeEvent.layout.y;
    };

  const scrollToFirstError = (
    errors: FieldErrors<PassportDetailsEntryValues>,
  ) => {
    const firstField = FIELD_ORDER.find((name) => errors[name]);
    if (!firstField) {
      return;
    }

    const offset = fieldOffsets.current[firstField];
    if (offset == null) {
      return;
    }

    scrollRef?.current?.scrollTo({
      y: Math.max(0, offset - 24),
      animated: true,
    });
  };

  const handleInvalidSubmit = (
    errors: FieldErrors<PassportDetailsEntryValues>,
  ) => {
    setTimeout(() => scrollToFirstError(errors), 120);
  };

  useImperativeHandle(ref, () => ({
    submit: () => {
      void form.handleSubmit(onSubmit, handleInvalidSubmit)();
    },
  }));

  const isManualEntry = passportImageUri == null;
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  useEffect(() => {
    if (!autofillFromOcr || isProcessing) {
      return;
    }

    form.reset({
      firstName: mapped.firstName,
      lastName: mapped.lastName,
      nationality: resolvedNationality,
      passportNumber: sanitizePassportNumber(mapped.passportNumber),
      dateOfBirth: '',
      validFrom: '',
      validTo: '',
    });
  }, [autofillFromOcr, form, isProcessing, mapped, resolvedNationality]);

  return (
    <View style={styles.container}>
      {passportImageUri ? (
        <View style={styles.passportPreviewWrap}>
          <Image
            source={{ uri: passportImageUri }}
            style={styles.passportPreview}
            resizeMode="cover"
          />
        </View>
      ) : null}

      {isManualEntry ? (
        <View style={styles.fasterWayCard}>
          <Text style={styles.fasterWayTitle}>
            Prefer a Faster way? Upload your Passport to automatically fill
            these details.
          </Text>
          <View style={styles.fasterWayActions}>
            <Pressable
              accessibilityRole="button"
              onPress={onScanPassport}
              style={styles.scanButton}
            >
              <Ionicons name="scan-outline" size={16} color="#386EFF" />
              <Text style={styles.scanButtonText}>Scan your passport</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onUploadFile}
              style={styles.uploadButton}
            >
              <Ionicons name="cloud-upload-outline" size={16} color="#fff" />
              <Text style={styles.uploadButtonText}>Upload File</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {isProcessing ? (
        <View style={styles.processingWrap}>
          <ProcessingRadialLoader size={56} />
          <Text style={styles.processingText}>Reading passport details...</Text>
        </View>
      ) : null}

      <Text style={styles.groupTitle}>Personal information</Text>

      <Controller
        control={form.control}
        name="firstName"
        render={({ field, fieldState }) => (
          <EntryTextField
            label="First Name"
            placeholder="First Name"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
            required
            onLayout={registerFieldOffset('firstName')}
          />
        )}
      />

      <Controller
        control={form.control}
        name="lastName"
        render={({ field, fieldState }) => (
          <EntryTextField
            label="Last Name"
            placeholder="Last Name"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
            required
            onLayout={registerFieldOffset('lastName')}
          />
        )}
      />

      <Text style={styles.groupTitle}>Passport information</Text>

      <Controller
        control={form.control}
        name="passportNumber"
        render={({ field, fieldState }) => (
          <EntryTextField
            label="Passport Number"
            placeholder="Passport Number"
            value={field.value}
            onChange={(text) => field.onChange(sanitizePassportNumber(text))}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
            required
            autoCapitalize="characters"
            onLayout={registerFieldOffset('passportNumber')}
          />
        )}
      />

      <Controller
        control={form.control}
        name="nationality"
        render={({ field, fieldState }) => (
          <NationalityField
            value={field.value}
            onPress={() => setNationalityPickerVisible(true)}
            errorMessage={fieldState.error?.message}
            onLayout={registerFieldOffset('nationality')}
          />
        )}
      />

      <Controller
        control={form.control}
        name="dateOfBirth"
        render={({ field, fieldState }) => (
          <PassportDateField
            label="Date of Birth"
            placeholder="DD/MM/YYYY"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
            required
            maxDate={today}
            calendarTitle="Date of Birth"
            onLayout={registerFieldOffset('dateOfBirth')}
          />
        )}
      />

      <View style={styles.dateRow}>
        <View style={styles.dateColumn}>
          <Controller
            control={form.control}
            name="validFrom"
            render={({ field, fieldState }) => (
              <PassportDateField
                label="Valid From"
                placeholder="DD/MM/YYYY"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                errorMessage={fieldState.error?.message}
                required
                calendarTitle="Passport valid from"
                onLayout={registerFieldOffset('validFrom')}
              />
            )}
          />
        </View>
        <View style={styles.dateColumn}>
          <Controller
            control={form.control}
            name="validTo"
            render={({ field, fieldState }) => (
              <PassportDateField
                label="Valid To"
                placeholder="DD/MM/YYYY"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                errorMessage={fieldState.error?.message}
                required
                calendarTitle="Passport expiry date"
                onLayout={registerFieldOffset('validTo')}
              />
            )}
          />
        </View>
      </View>

      <CountrySelectorModal
        visible={nationalityPickerVisible}
        title="Select Nationality"
        variant="passport"
        countries={filteredCountries}
        loading={countriesLoading}
        errorMessage={
          countriesError ? 'Failed to load countries from backend API.' : null
        }
        searchQuery={countrySearchQuery}
        onSearchQueryChange={setCountrySearchQuery}
        onRetry={() => {
          void refetchCountries();
        }}
        onClose={() => {
          setNationalityPickerVisible(false);
          setCountrySearchQuery('');
        }}
        onSelectCountry={(country) => {
          form.setValue('nationality', country, { shouldValidate: true });
          setNationalityPickerVisible(false);
          setCountrySearchQuery('');
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: 0,
  },
  passportPreviewWrap: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8ECF5',
    marginBottom: 20,
    backgroundColor: '#F4F6FA',
  },
  passportPreview: {
    width: '100%',
    height: 180,
  },
  fasterWayCard: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ced4e5',
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 16,
    marginBottom: 20,
  },
  fasterWayTitle: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#4a5168',
    marginBottom: 14,
  },
  fasterWayActions: {
    flexDirection: 'row',
    gap: 10,
  },
  scanButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#386EFF',
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  scanButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  uploadButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    backgroundColor: '#386EFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  uploadButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  processingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginBottom: 8,
    gap: 10,
  },
  processingText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  groupTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
    marginBottom: 12,
    marginTop: 4,
  },
  fieldWrap: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  requiredMark: {
    color: '#e06a6a',
  },
  fieldInputWrap: {
    height: 52,
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldIcon: {
    marginRight: 10,
    alignSelf: 'center',
  },
  fieldInput: {
    flex: 1,
    height: 48,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#535a69',
    paddingVertical: 0,
  },
  calendarButton: {
    marginLeft: 8,
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eef3ff',
  },
  nationalityContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
    paddingRight: 8,
  },
  nationalityText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#535a69',
  },
  nationalityPlaceholder: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#9aa3b7',
  },
  fieldError: {
    marginTop: 4,
    fontSize: 12,
    color: '#bf4d4d',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateColumn: {
    flex: 1,
  },
});
