import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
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

import { Button } from '@/components/ui/button';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import {
  useCountries,
  useFilteredCountries,
} from '@/features/onboarding/hooks/useCountries';
import { usePassportOcrStore } from '@/features/onboarding/store/passportOcrStore';
import type { Country } from '@/features/onboarding/types/country';
import {
  pickImageFromCamera,
  pickImageFromLibrary,
  requestCameraPermission,
} from '@/services/imagePicker';

type TravellerFormValues = {
  firstName: string;
  lastName: string;
  passportNumber: string;
  nationality: Country;
};

type AddTravellerModalProps = {
  visible: boolean;
  mode?: 'add' | 'edit';
  initialTraveller?: TravellerFormValues | null;
  onClose: () => void;
  onSave: (traveller: TravellerFormValues) => void;
};

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.92;

export function AddTravellerModal({
  visible,
  mode = 'add',
  initialTraveller = null,
  onClose,
  onSave,
}: AddTravellerModalProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const screen = Dimensions.get('screen');
  const insets = useSafeAreaInsets();

  const overlayWidth = Math.max(winW, screen.width);
  const overlayHeight = Math.max(winH, screen.height);
  const sheetHeight = Math.round(overlayHeight * SHEET_HEIGHT_RATIO);
  const footerSafePadding = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? 12 : 8,
  );

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [nationality, setNationality] = useState<Country | null>(null);
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const uploadedImage = usePassportOcrStore((s) => s.uploadedImage);
  const isEditMode = mode === 'edit';

  const {
    data: countries = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useCountries();
  const filteredCountries = useFilteredCountries(countries, countrySearch);

  useEffect(() => {
    if (!visible) return;

    if (isEditMode && initialTraveller) {
      setFirstName(initialTraveller.firstName);
      setLastName(initialTraveller.lastName);
      setPassportNumber(initialTraveller.passportNumber);
      setNationality(initialTraveller.nationality);
      return;
    }

    setFirstName('');
    setLastName('');
    setPassportNumber('');
    setNationality(null);
  }, [visible, isEditMode, initialTraveller]);

  const canSave =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    passportNumber.trim().length > 0 &&
    nationality != null;

  const handleBrowseFile = async () => {
    const picked = await pickImageFromLibrary({
      allowsEditing: true,
      quality: 0.9,
    });
    if (!picked) return;
    setFirstName('Priya');
    setLastName('Sharma');
    setPassportNumber('Z4829103');
    setNationality({ name: 'Spain', alpha2: 'ES' });
  };

  const handleScanPassport = async () => {
    const permission = await requestCameraPermission();
    if (!permission.granted) return;
    const picked = await pickImageFromCamera({
      allowsEditing: true,
      quality: 0.9,
    });
    if (!picked) return;
    setFirstName('Ali');
    setLastName('Gora');
    setPassportNumber('AG6432109');
    setNationality({ name: 'India', alpha2: 'IN' });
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
            accessibilityLabel="Close add traveller"
            style={StyleSheet.absoluteFillObject}
            onPress={onClose}
          />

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
                { paddingBottom: footerSafePadding + 16 },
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
                  {uploadedImage ? (
                    <Image
                      source={{ uri: uploadedImage.uri }}
                      resizeMode="cover"
                      style={styles.passportImage}
                    />
                  ) : (
                    <View style={styles.passportPlaceholder}>
                      <Ionicons
                        name="document-text-outline"
                        size={42}
                        color="#8c95ac"
                      />
                    </View>
                  )}
                  <View style={styles.passportOverlay}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void handleBrowseFile()}
                      style={styles.browseButton}
                    >
                      <Text style={styles.browseButtonText}>Browse File</Text>
                      <Ionicons
                        name="cloud-upload-outline"
                        size={16}
                        color="#fff"
                      />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void handleScanPassport()}
                      style={styles.scanButtonOverlay}
                    >
                      <Text style={styles.scanButtonOverlayText}>
                        Scan Passport
                      </Text>
                      <Ionicons name="camera-outline" size={16} color="#fff" />
                    </Pressable>
                  </View>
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
                      onPress={() => void handleBrowseFile()}
                      style={styles.browseButton}
                    >
                      <Text style={styles.browseButtonText}>Browse File</Text>
                      <Ionicons
                        name="cloud-upload-outline"
                        size={16}
                        color="#fff"
                      />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void handleScanPassport()}
                      style={styles.scanButton}
                    >
                      <Text style={styles.scanButtonText}>Scan Passport</Text>
                      <Ionicons
                        name="camera-outline"
                        size={16}
                        color="#386EFF"
                      />
                    </Pressable>
                  </View>
                </View>
              )}

              <Field
                label="First Name *"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
              />
              <Field
                label="Last Name *"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
              />
              <Field
                label="Passport Number *"
                value={passportNumber}
                onChangeText={setPassportNumber}
                placeholder="Passport Number"
              />

              <Text style={styles.fieldLabel}>Citizenship *</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setCountrySearch('');
                  setCountryPickerVisible(true);
                }}
                style={styles.selectField}
              >
                {nationality ? (
                  <View style={styles.selectRow}>
                    <CountryFlag alpha2={nationality.alpha2} size="sm" />
                    <Text style={styles.selectText}>{nationality.name}</Text>
                  </View>
                ) : (
                  <Text style={styles.placeholderText}>Select citizenship</Text>
                )}
                <Ionicons name="chevron-forward" size={16} color="#94a0bd" />
              </Pressable>

              {isEditMode ? (
                <View style={styles.footerActions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={onClose}
                    style={styles.cancelButton}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={!canSave}
                    onPress={() => {
                      if (!nationality || !canSave) return;
                      onSave({
                        firstName: firstName.trim(),
                        lastName: lastName.trim(),
                        passportNumber: passportNumber.trim(),
                        nationality,
                      });
                      onClose();
                    }}
                    style={[
                      styles.saveButton,
                      !canSave && styles.saveButtonDisabled,
                    ]}
                  >
                    <Text style={styles.saveButtonText}>Save details</Text>
                  </Pressable>
                </View>
              ) : (
                <Button
                  label="Save travellers"
                  variant="primary"
                  disabled={!canSave}
                  rightIcon="arrow-forward"
                  onPress={() => {
                    if (!nationality || !canSave) return;
                    onSave({
                      firstName: firstName.trim(),
                      lastName: lastName.trim(),
                      passportNumber: passportNumber.trim(),
                      nationality,
                    });
                    onClose();
                  }}
                />
              )}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>

      <CountrySelectorModal
        visible={countryPickerVisible}
        title="Select Citizenship"
        selectedCountry={nationality}
        countries={filteredCountries}
        loading={isLoading}
        errorMessage={
          isError ? (error?.message ?? 'Failed to load countries.') : null
        }
        searchQuery={countrySearch}
        onSearchQueryChange={setCountrySearch}
        onSelectCountry={(country) => {
          setNationality(country);
          setCountryPickerVisible(false);
        }}
        onClose={() => setCountryPickerVisible(false)}
        onRetry={() => void refetch()}
      />
    </>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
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

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheetDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    overflow: 'hidden',
  },
  sheetBody: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  headerRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#f3f5f9',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#8c95ac',
  },
  uploadBox: {
    marginTop: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ced4e5',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#386EFF',
  },
  uploadHint: {
    marginTop: 6,
    fontSize: 12,
    color: '#8c95ac',
    textAlign: 'center',
  },
  uploadActions: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  browseButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#386EFF',
    paddingVertical: 12,
  },
  browseButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  scanButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#386EFF',
    backgroundColor: '#fff',
    paddingVertical: 12,
  },
  scanButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#386EFF',
  },
  fieldBlock: {
    marginBottom: 14,
  },
  fieldLabel: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#e2e6ef',
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1a1a2e',
  },
  selectField: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#e2e6ef',
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectText: {
    fontSize: 15,
    color: '#1a1a2e',
  },
  placeholderText: {
    fontSize: 15,
    color: '#9aa3b7',
  },
  passportPreview: {
    marginTop: 18,
    marginBottom: 18,
    borderRadius: 16,
    overflow: 'hidden',
    minHeight: 180,
    backgroundColor: '#eef1f7',
  },
  passportImage: {
    width: '100%',
    height: 180,
  },
  passportPlaceholder: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passportOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    gap: 10,
  },
  scanButtonOverlay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 12,
  },
  scanButtonOverlayText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  footerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#386EFF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#386EFF',
  },
  saveButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#386EFF',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
