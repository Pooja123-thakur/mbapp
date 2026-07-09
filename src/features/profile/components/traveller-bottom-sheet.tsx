import { Ionicons } from '@expo/vector-icons';
import { ArrowRight, Camera, Upload } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toast } from '@/components/ui/toast';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import {
  useCountries,
  useFilteredCountries,
} from '@/features/onboarding/hooks/useCountries';
import type { Country } from '@/features/onboarding/types/country';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';
import type { SavedTraveller } from '@/features/profile/store/savedTravellersStore';
import { resolveCitizenshipAlpha2 } from '@/features/profile/utils/resolveCitizenshipAlpha2';

export type TravellerSheetValues = {
  firstName: string;
  lastName: string;
  passportNumber: string;
  citizenship: string;
  citizenshipAlpha2: string;
};

type TravellerBottomSheetProps = {
  visible: boolean;
  mode: 'add' | 'edit';
  traveller?: SavedTraveller | null;
  onClose: () => void;
  onSave: (values: TravellerSheetValues) => void;
};

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.92;
const PASSPORT_PLACEHOLDER = require('../../../../assets/home/application-card/passport-flag-illustration.png');

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  half = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  half?: boolean;
}) {
  return (
    <View style={[styles.field, half && styles.fieldHalf]}>
      <Text style={styles.fieldLabel}>
        {label}
        <Text style={styles.required}> *</Text>
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9aa3b7"
        style={styles.input}
      />
    </View>
  );
}

export function TravellerBottomSheet({
  visible,
  mode,
  traveller = null,
  onClose,
  onSave,
}: TravellerBottomSheetProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const screen = Dimensions.get('screen');
  const insets = useSafeAreaInsets();

  const overlayWidth = Math.max(winW, screen.width);
  const overlayHeight = Math.max(winH, screen.height);
  const sheetHeight = Math.round(overlayHeight * SHEET_HEIGHT_RATIO);
  const footerSafePadding = Math.max(insets.bottom, 16);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [citizenship, setCitizenship] = useState('');
  const [citizenshipCountry, setCitizenshipCountry] = useState<Country | null>(
    null,
  );
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const isEditMode = mode === 'edit';
  const countriesQuery = useCountries();
  const countries = countriesQuery.data ?? [];
  const filteredCountries = useFilteredCountries(countries, countrySearch);

  const matchedTravellerCountry = useMemo(() => {
    if (!traveller) return null;
    return (
      countries.find(
        (country) => country.alpha2 === traveller.citizenshipAlpha2,
      ) ??
      countries.find(
        (country) =>
          country.name.toLowerCase() === traveller.citizenship.toLowerCase(),
      ) ??
      null
    );
  }, [countries, traveller]);

  useEffect(() => {
    if (!visible) return;

    if (isEditMode && traveller) {
      setFirstName(traveller.firstName);
      setLastName(traveller.lastName);
      setPassportNumber(traveller.passportNumber);
      setCitizenship(traveller.citizenship);
      setCitizenshipCountry(matchedTravellerCountry);
      setCountrySearch('');
      return;
    }

    setFirstName('');
    setLastName('');
    setPassportNumber('');
    setCitizenship('');
    setCitizenshipCountry(null);
    setCountrySearch('');
  }, [visible, isEditMode, matchedTravellerCountry, traveller]);

  const hasRequiredFields =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    passportNumber.trim().length > 0 &&
    citizenship.trim().length > 0;

  // Match provided UI: edit sheet keeps Save enabled, add sheet enables only after inputs.
  const canSave = isEditMode ? true : hasRequiredFields;

  const handleBrowseFile = () => {
    toast.info('Browse file — placeholder upload.');
    setFirstName('Priya');
    setLastName('Sharma');
    setPassportNumber('123456789');
    setCitizenship('United Kingdom');
  };

  const handleScanPassport = () => {
    toast.info('Scan passport — placeholder upload.');
    setFirstName('Priya');
    setLastName('Sharma');
    setPassportNumber('123456789');
    setCitizenship('United Kingdom');
  };

  const handleSave = () => {
    if (!canSave) return;

    onSave({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      passportNumber: passportNumber.trim(),
      citizenship: citizenship.trim(),
      citizenshipAlpha2:
        citizenshipCountry?.alpha2 ??
        resolveCitizenshipAlpha2(
          citizenship,
          traveller?.citizenshipAlpha2 ?? 'ES',
        ),
    });
    onClose();
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={onClose}
        {...(Platform.OS === 'android' ? { statusBarTranslucent: true } : {})}
        {...(Platform.OS === 'ios'
          ? { presentationStyle: 'overFullScreen' as const }
          : {})}
      >
        <View
          style={[
            styles.modalRoot,
            { width: overlayWidth, minHeight: overlayHeight },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close traveller sheet"
            style={StyleSheet.absoluteFillObject}
            onPress={onClose}
          />

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.keyboardAvoid}
          >
            <Animated.View
              entering={SlideInDown.duration(280)}
              exiting={SlideOutDown.duration(220)}
              style={[
                styles.sheetDock,
                { width: overlayWidth, height: sheetHeight },
              ]}
            >
              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[
                  styles.sheetBody,
                  { paddingBottom: footerSafePadding + 88 },
                ]}
              >
                <View style={styles.headerRow}>
                  <View style={{ flex: 1 }} />
                  <Pressable
                    accessibilityRole="button"
                    onPress={onClose}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={20} color="#8c95ac" />
                  </Pressable>
                </View>

                <Text style={styles.title}>Who&apos;s Traveling</Text>
                <Text style={styles.subtitle}>
                  Add all travellers included in this visa application before
                  continuing.
                </Text>

                {isEditMode ? (
                  <View style={styles.passportPreview}>
                    <Image
                      accessibilityIgnoresInvertColors
                      resizeMode="cover"
                      source={PASSPORT_PLACEHOLDER}
                      style={styles.passportImage}
                    />
                  </View>
                ) : (
                  <View style={styles.uploadBox}>
                    <Text style={styles.uploadTitle}>
                      Browse your file to upload!
                    </Text>
                    <Text style={styles.uploadHint}>
                      Supported Format: SVG, JPG, PNG (10mb each)
                    </Text>

                    <View style={styles.uploadActions}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={handleBrowseFile}
                        style={styles.browseButton}
                      >
                        <Upload color="#fff" size={16} strokeWidth={2.2} />
                        <Text style={styles.browseButtonText}>Browse File</Text>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        onPress={handleScanPassport}
                        style={styles.scanButton}
                      >
                        <Camera
                          color={PROFILE_COLORS.primary}
                          size={16}
                          strokeWidth={2.2}
                        />
                        <Text style={styles.scanButtonText}>Scan Passport</Text>
                      </Pressable>
                    </View>
                  </View>
                )}

                <View style={styles.formRow}>
                  <FormField
                    half
                    label="First Name"
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="First Name"
                  />
                  <FormField
                    half
                    label="Last Name"
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Last Name"
                  />
                </View>

                <FormField
                  label="Passport Number"
                  value={passportNumber}
                  onChangeText={setPassportNumber}
                  placeholder="Passport Number"
                />

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>
                    Citizenship
                    <Text style={styles.required}> *</Text>
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setCountryPickerVisible(true)}
                    style={styles.selectField}
                  >
                    <Text
                      style={[
                        styles.selectText,
                        !citizenship.trim() && styles.placeholderText,
                      ]}
                      numberOfLines={1}
                    >
                      {citizenship.trim() || 'Citizenship'}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="#8ea0cb" />
                  </Pressable>
                </View>
              </ScrollView>

              <View
                style={[styles.footer, { paddingBottom: footerSafePadding }]}
              >
                <Pressable
                  accessibilityRole="button"
                  disabled={!canSave}
                  onPress={handleSave}
                >
                  {({ pressed }) => (
                    <View
                      style={[
                        styles.saveButton,
                        !canSave && styles.saveButtonDisabled,
                        pressed && canSave && styles.pressed,
                      ]}
                    >
                      <Text style={styles.saveButtonText}>Save travellers</Text>
                      <ArrowRight color="#fff" size={18} strokeWidth={2.4} />
                    </View>
                  )}
                </Pressable>
              </View>
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
      <CountrySelectorModal
        visible={countryPickerVisible}
        title="Select your Citizenship"
        variant="passport"
        selectionMode="single"
        selectedCountry={citizenshipCountry}
        countries={filteredCountries}
        loading={countriesQuery.isLoading}
        errorMessage={countriesQuery.error ? 'Failed to load countries.' : null}
        searchQuery={countrySearch}
        onSearchQueryChange={setCountrySearch}
        onSelectCountry={(country) => {
          setCitizenshipCountry(country);
          setCitizenship(country.name);
          setCountryPickerVisible(false);
          setCountrySearch('');
        }}
        onClearCountry={() => {
          setCitizenshipCountry(null);
          setCitizenship('');
        }}
        onClose={() => {
          setCountryPickerVisible(false);
          setCountrySearch('');
        }}
        onRetry={() => void countriesQuery.refetch()}
      />
    </>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
  },
  keyboardAvoid: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetDock: {
    alignSelf: 'center',
  },
  sheetBody: {
    backgroundColor: '#fff',
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    paddingHorizontal: 20,
    paddingTop: 8,
    flexGrow: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f3f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.muted,
  },
  passportPreview: {
    marginTop: 18,
    marginBottom: 4,
    borderRadius: 16,
    overflow: 'hidden',
    minHeight: 180,
    backgroundColor: '#eef1f7',
  },
  passportImage: {
    width: '100%',
    height: 180,
  },
  uploadBox: {
    marginTop: 18,
    marginBottom: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ced4e5',
    backgroundColor: '#fff',
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  uploadTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.primary,
  },
  uploadHint: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.muted,
    textAlign: 'center',
  },
  uploadActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    width: '100%',
  },
  browseButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 999,
    backgroundColor: PROFILE_COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  browseButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  scanButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: PROFILE_COLORS.primary,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  scanButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.primary,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  field: {
    marginTop: 14,
    gap: 8,
  },
  fieldHalf: {
    flex: 1,
    marginTop: 0,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  required: {
    color: '#E74C3C',
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e6ef',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  selectField: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e6ef',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    flex: 1,
    marginRight: 8,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  placeholderText: {
    color: '#9aa3b7',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: PROFILE_COLORS.divider,
  },
  saveButton: {
    minHeight: 52,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: PROFILE_COLORS.primary,
  },
  saveButtonDisabled: {
    backgroundColor: '#A3A8B1',
  },
  saveButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  pressed: {
    opacity: 0.9,
  },
});
