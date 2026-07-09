import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import { TravelDatesCalendarModal } from '@/features/onboarding/components/travel-dates-calendar-modal';
import { APPOINTMENT_CITIES } from '@/features/onboarding/constants/appointmentCities';
import {
  useCountries,
  useFilteredCountries,
} from '@/features/onboarding/hooks/useCountries';
import { useOnboardingStore } from '@/features/onboarding/store/onboardingStore';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';
import type { Country } from '@/features/onboarding/types/country';
import {
  formatDisplayDate,
  parseDateKey,
  toDateKey,
} from '@/features/onboarding/utils/formatTravelDateRange';

type EditVisaDetailsModalProps = {
  visible: boolean;
  presentation?: 'modal' | 'screen';
  onClose: () => void;
  onSaved: () => void;
};

type DateField = 'entry' | 'exit' | null;

export function EditVisaDetailsModal({
  visible,
  presentation = 'modal',
  onClose,
  onSaved,
}: EditVisaDetailsModalProps) {
  const tripType = useOnboardingStore((s) => s.tripType);
  const destinationCountry = useOnboardingStore((s) => s.destinationCountry);
  const guideCountry = useOnboardingStore((s) => s.guideCountry);
  const travelStart = useOnboardingStore((s) => s.travelStart);
  const travelEnd = useOnboardingStore((s) => s.travelEnd);
  const setGuideCountry = useOnboardingStore((s) => s.setGuideCountry);
  const setDestinationCountry = useOnboardingStore(
    (s) => s.setDestinationCountry,
  );
  const setTripDetails = useOnboardingStore((s) => s.setTripDetails);
  const appointment = useVisaApplicationStore((s) => s.appointment);
  const setAppointment = useVisaApplicationStore((s) => s.setAppointment);

  const [country, setCountry] = useState<Country | null>(null);
  const [visaType, setVisaType] = useState<'single' | 'multi'>('single');
  const [entryDate, setEntryDate] = useState<Date | null>(null);
  const [exitDate, setExitDate] = useState<Date | null>(null);
  const [vfsCityId, setVfsCityId] = useState('new-delhi');
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);
  const [confirmCountryChangeVisible, setConfirmCountryChangeVisible] =
    useState(false);
  const [vfsPickerVisible, setVfsPickerVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [activeDateField, setActiveDateField] = useState<DateField>(null);
  const [countrySearch, setCountrySearch] = useState('');

  const {
    data: countries = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useCountries();
  const filteredCountries = useFilteredCountries(countries, countrySearch);

  const vfsCity = useMemo(
    () =>
      APPOINTMENT_CITIES.find((item) => item.id === vfsCityId) ??
      APPOINTMENT_CITIES[0],
    [vfsCityId],
  );

  useEffect(() => {
    if (!visible) {
      return;
    }

    const activeCountry = guideCountry ?? destinationCountry;
    setCountry(activeCountry);
    setVisaType(tripType ?? 'single');
    setEntryDate(
      travelStart ? parseDateKey(travelStart) : new Date(2026, 5, 15),
    );
    setExitDate(travelEnd ? parseDateKey(travelEnd) : new Date(2026, 5, 25));
    setVfsCityId(appointment?.cityId ?? 'new-delhi');
    setConfirmCountryChangeVisible(false);
    setCountryPickerVisible(false);
  }, [
    visible,
    guideCountry,
    destinationCountry,
    tripType,
    travelStart,
    travelEnd,
    appointment?.cityId,
  ]);

  const handleOpenCountryPicker = () => {
    setCountrySearch('');
    setConfirmCountryChangeVisible(true);
  };

  const handleConfirmCountryChange = () => {
    setConfirmCountryChangeVisible(false);
    setCountryPickerVisible(true);
  };

  const handleSave = () => {
    if (!country || !entryDate || !exitDate) {
      return;
    }

    const startKey = toDateKey(entryDate);
    const endKey = toDateKey(exitDate);

    setGuideCountry(country);
    setDestinationCountry(country);
    setTripDetails({
      tripType: visaType,
      travelStart: startKey,
      travelEnd: endKey,
      guideCountry: country,
    });

    if (appointment) {
      setAppointment({
        ...appointment,
        cityId: vfsCity.id,
        cityName: vfsCity.name,
      });
    }

    onSaved();
    onClose();
  };

  const editContent = (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onClose}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={18} color="#5b6bff" />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Visa Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.formCard}>
          <FieldBlock label="Country">
            <Pressable
              accessibilityRole="button"
              onPress={handleOpenCountryPicker}
              style={styles.selectField}
            >
              <View style={styles.selectLeft}>
                {country ? (
                  <CountryFlag alpha2={country.alpha2} size="sm" />
                ) : null}
                <Text style={styles.selectText}>
                  {country?.name ?? 'Select country'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94a0bd" />
            </Pressable>
          </FieldBlock>

          <FieldBlock label="Visa Type">
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setVisaType((current) =>
                  current === 'single' ? 'multi' : 'single',
                )
              }
              style={styles.selectField}
            >
              <Text style={styles.selectText}>
                {visaType === 'multi'
                  ? 'Multi-Country visa'
                  : 'Single Country visa'}
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#94a0bd" />
            </Pressable>
          </FieldBlock>

          <FieldBlock label="Entry Date">
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setActiveDateField('entry');
                setCalendarVisible(true);
              }}
              style={styles.selectField}
            >
              <View style={styles.selectLeft}>
                <Ionicons name="calendar-outline" size={16} color="#8c95ac" />
                <Text style={styles.selectText}>
                  {entryDate
                    ? formatDisplayDate(toDateKey(entryDate))
                    : 'Select date'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94a0bd" />
            </Pressable>
          </FieldBlock>

          <FieldBlock label="Exit Date">
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setActiveDateField('exit');
                setCalendarVisible(true);
              }}
              style={styles.selectField}
            >
              <View style={styles.selectLeft}>
                <Ionicons name="calendar-outline" size={16} color="#8c95ac" />
                <Text style={styles.selectText}>
                  {exitDate
                    ? formatDisplayDate(toDateKey(exitDate))
                    : 'Select date'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94a0bd" />
            </Pressable>
          </FieldBlock>

          <FieldBlock label="VFS Center/location">
            <Pressable
              accessibilityRole="button"
              onPress={() => setVfsPickerVisible(true)}
              style={styles.selectField}
            >
              <View style={styles.selectLeft}>
                <Ionicons name="location-outline" size={16} color="#8c95ac" />
                <Text style={styles.selectText}>{vfsCity.name} Center</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94a0bd" />
            </Pressable>
          </FieldBlock>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Save Changes" variant="primary" onPress={handleSave} />
      </View>
    </SafeAreaView>
  );

  if (!visible) {
    return null;
  }

  return (
    <>
      {presentation === 'screen' ? (
        editContent
      ) : (
        <Modal
          visible={visible}
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={onClose}
        >
          {editContent}
        </Modal>
      )}

      <Modal
        visible={confirmCountryChangeVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmCountryChangeVisible(false)}
      >
        <Pressable
          style={styles.confirmOverlay}
          onPress={() => setConfirmCountryChangeVisible(false)}
        >
          <Pressable
            style={styles.confirmCard}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.confirmHeader}>
              <Text style={styles.confirmTitle}>Confirm Change</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={() => setConfirmCountryChangeVisible(false)}
                style={styles.confirmCloseButton}
              >
                <Ionicons name="close" size={18} color="#8c95ac" />
              </Pressable>
            </View>

            <View style={styles.confirmWarning}>
              <Ionicons name="warning-outline" size={18} color="#e67e22" />
              <Text style={styles.confirmWarningText}>
                Changing the country will reset your application details.
              </Text>
            </View>

            <View style={styles.confirmBulletList}>
              <Text style={styles.confirmBullet}>
                • Slot availability will change
              </Text>
              <Text style={styles.confirmBullet}>
                • Travel services may change
              </Text>
              <Text style={styles.confirmBullet}>
                • Total price will be updated
              </Text>
            </View>

            <Text style={styles.confirmQuestion}>Do you want to continue?</Text>

            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmCountryChangeVisible(false)}
                style={styles.confirmCancelButton}
              >
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handleConfirmCountryChange}
                style={styles.confirmContinueButton}
              >
                <Text style={styles.confirmContinueText}>Continue</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <CountrySelectorModal
        visible={countryPickerVisible}
        title="Select Country"
        selectedCountry={country}
        countries={filteredCountries}
        loading={isLoading}
        errorMessage={
          isError ? (error?.message ?? 'Failed to load countries.') : null
        }
        searchQuery={countrySearch}
        onSearchQueryChange={setCountrySearch}
        onSelectCountry={(nextCountry) => {
          setCountry(nextCountry);
          setCountryPickerVisible(false);
        }}
        onClose={() => setCountryPickerVisible(false)}
        onRetry={() => void refetch()}
      />

      <Modal
        visible={vfsPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setVfsPickerVisible(false)}
      >
        <Pressable
          style={styles.pickerOverlay}
          onPress={() => setVfsPickerVisible(false)}
        >
          <Pressable style={styles.pickerCard} onPress={() => undefined}>
            <Text style={styles.pickerTitle}>Select VFS Center</Text>
            {APPOINTMENT_CITIES.map((city) => (
              <Pressable
                key={city.id}
                accessibilityRole="button"
                onPress={() => {
                  setVfsCityId(city.id);
                  setVfsPickerVisible(false);
                }}
                style={styles.pickerRow}
              >
                <Text style={styles.pickerRowText}>{city.name} Center</Text>
                {vfsCityId === city.id ? (
                  <Ionicons name="checkmark" size={18} color="#386EFF" />
                ) : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      <TravelDatesCalendarModal
        visible={calendarVisible}
        countryName={country?.name ?? 'Destination'}
        initialStart={entryDate}
        initialEnd={exitDate}
        onClose={() => {
          setCalendarVisible(false);
          setActiveDateField(null);
        }}
        onConfirm={(start, end) => {
          if (activeDateField === 'entry') {
            setEntryDate(start);
          } else if (activeDateField === 'exit') {
            setExitDate(end);
          } else {
            setEntryDate(start);
            setExitDate(end);
          }
          setCalendarVisible(false);
          setActiveDateField(null);
        }}
      />
    </>
  );
}

function FieldBlock({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    padding: 16,
    paddingBottom: 24,
  },
  formCard: {
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    padding: 16,
    gap: 16,
  },
  fieldBlock: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  selectField: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#e2e6ef',
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  selectLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  selectText: {
    fontSize: 15,
    color: '#1a1a2e',
    flexShrink: 1,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e8ecf5',
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  pickerCard: {
    borderRadius: 18,
    backgroundColor: '#fff',
    padding: 16,
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f7',
  },
  pickerRowText: {
    fontSize: 15,
    color: '#1a1a2e',
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    backgroundColor: '#fff',
    padding: 20,
  },
  confirmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  confirmCloseButton: {
    position: 'absolute',
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 14,
    backgroundColor: '#fff8e7',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  confirmWarningText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  confirmBulletList: {
    gap: 8,
    marginBottom: 14,
    paddingLeft: 4,
  },
  confirmBullet: {
    fontSize: 14,
    lineHeight: 20,
    color: '#5c6478',
  },
  confirmQuestion: {
    fontSize: 14,
    color: '#8c95ac',
    marginBottom: 18,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmCancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e6ef',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  confirmContinueButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: '#e74c3c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmContinueText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
