import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { CountrySelectorModal } from '@/features/onboarding/components/country-selector-modal';
import {
  areAllLegsComplete,
  getMainDestinationCountry,
  MultiCountryTripSection,
  type SchengenTripLeg,
} from '@/features/onboarding/components/multi-country-trip-section';
import { TravelDatesCalendarModal } from '@/features/onboarding/components/travel-dates-calendar-modal';
import { TripTypeCard } from '@/features/onboarding/components/trip-type-card';
import { useCountries } from '@/features/onboarding/hooks/useCountries';
import type { Country } from '@/features/onboarding/types/country';
import {
  formatTravelDateRange,
  formatTripBannerDate,
  getTripDurationDays,
} from '@/features/onboarding/utils/formatTravelDateRange';

import MultiCountryIllustration from '../../../../assets/onboarding/visa-application/multi-country.svg';
import SingleCountryIllustration from '../../../../assets/onboarding/visa-application/single-country.svg';

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.88;
const HORIZONTAL_GUTTER = 20;
const PRIMARY_LEG_ID = 'primary';

export type TripType = 'single' | 'multi';

export type VisaApplicationSheetPresentation =
  | 'destination'
  | 'start-application';

type VisaApplicationSheetProps = {
  visible: boolean;
  country: Country | null;
  presentation?: VisaApplicationSheetPresentation;
  initialTripType?: TripType | null;
  initialTravelStart?: Date | null;
  initialTravelEnd?: Date | null;
  onClose: () => void;
  onPrimaryCountryChange?: (country: Country) => void;
  onContinue: (payload: {
    tripType: TripType;
    travelStart: Date;
    travelEnd: Date;
    guideCountry: Country;
    schengenLegs: {
      country: Country;
      travelStart: Date;
      travelEnd: Date;
    }[];
  }) => void;
};

function DashedDivider() {
  return (
    <View style={styles.dashedDividerWrap}>
      {Array.from({ length: 28 }, (_, index) => (
        <View key={index} style={styles.dash} />
      ))}
    </View>
  );
}

function createPrimaryLeg(
  country: Country,
  travelStart: Date | null,
  travelEnd: Date | null,
): SchengenTripLeg {
  return {
    id: PRIMARY_LEG_ID,
    country,
    travelStart,
    travelEnd,
    isPrimary: true,
  };
}

function createLegId(): string {
  return `leg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function TripDurationBanner({ start, end }: { start: Date; end: Date }) {
  const dayCount = getTripDurationDays(start, end);

  return (
    <View style={styles.tripDurationBanner}>
      <View style={styles.tripDurationIconWrap}>
        <Ionicons name="calendar-outline" size={20} color="#1f9d55" />
        <View style={styles.tripDurationEditBadge}>
          <Ionicons name="create-outline" size={10} color="#1f9d55" />
        </View>
      </View>
      <View style={styles.tripDurationCopy}>
        <Text style={styles.tripDurationTitle}>{dayCount} Days Trip</Text>
        <Text style={styles.tripDurationDates}>
          {formatTripBannerDate(start)} {'->'} {formatTripBannerDate(end)}
        </Text>
      </View>
    </View>
  );
}

function DatePickerField({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string | null;
  onPress: () => void;
}) {
  return (
    <View style={styles.dateFieldBlock}>
      <Text style={styles.dateFieldLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={styles.dateField}
      >
        <Ionicons name="calendar-outline" size={16} color="#8c95ac" />
        <Text
          style={[styles.dateFieldText, !value && styles.dateFieldPlaceholder]}
        >
          {value ?? 'Select Date'}
        </Text>
      </Pressable>
    </View>
  );
}

export function VisaApplicationSheet({
  visible,
  country,
  presentation = 'destination',
  initialTripType = null,
  initialTravelStart = null,
  initialTravelEnd = null,
  onClose,
  onPrimaryCountryChange,
  onContinue,
}: VisaApplicationSheetProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const screen = Dimensions.get('screen');
  const insets = useSafeAreaInsets();
  const {
    data: countries = [],
    isLoading: countriesLoading,
    isError: countriesError,
    error,
    refetch,
  } = useCountries();

  const overlayWidth = Math.max(winW, screen.width);
  const overlayHeight = Math.max(winH, screen.height);
  const isStartApplication = presentation === 'start-application';
  const footerSafePadding = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? 12 : 8,
  );

  const [tripType, setTripType] = useState<TripType | null>(initialTripType);
  const [travelStart, setTravelStart] = useState<Date | null>(
    initialTravelStart,
  );
  const [travelEnd, setTravelEnd] = useState<Date | null>(initialTravelEnd);
  const [schengenLegs, setSchengenLegs] = useState<SchengenTripLeg[]>([]);
  const [editingLegId, setEditingLegId] = useState<string | null>(null);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);
  const [countryPickerMode, setCountryPickerMode] = useState<
    'add' | 'replace-primary'
  >('add');
  const [countrySearch, setCountrySearch] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const multiSectionY = useRef(0);

  const sheetHeightRatio =
    isStartApplication && tripType === 'multi'
      ? 0.94
      : isStartApplication
        ? 0.9
        : SHEET_HEIGHT_RATIO;
  const sheetHeight = Math.round(overlayHeight * sheetHeightRatio);
  const useCompactTripCards = isStartApplication;

  const syncPrimaryLeg = useCallback(
    (primaryCountry: Country | null, start: Date | null, end: Date | null) => {
      if (!primaryCountry) {
        setSchengenLegs([]);
        return;
      }

      setSchengenLegs((current) => {
        const additionalLegs = current.filter((leg) => !leg.isPrimary);
        return [
          createPrimaryLeg(primaryCountry, start, end),
          ...additionalLegs,
        ];
      });
    },
    [],
  );

  useEffect(() => {
    if (!visible) {
      return;
    }

    setTripType(initialTripType);
    setTravelStart(initialTravelStart);
    setTravelEnd(initialTravelEnd);
    setCalendarVisible(false);
    setCountryPickerVisible(false);
    setCountryPickerMode('add');
    setCountrySearch('');
    setEditingLegId(null);

    if (country) {
      const useStoredDatesForPrimary = initialTripType === 'single';
      syncPrimaryLeg(
        country,
        useStoredDatesForPrimary ? initialTravelStart : null,
        useStoredDatesForPrimary ? initialTravelEnd : null,
      );
    } else {
      setSchengenLegs([]);
    }
  }, [
    visible,
    initialTripType,
    initialTravelStart,
    initialTravelEnd,
    country,
    syncPrimaryLeg,
  ]);

  useEffect(() => {
    if (!visible || !country || tripType !== 'multi') {
      return;
    }

    setSchengenLegs((current) => {
      const primary = current.find((leg) => leg.isPrimary);
      const additionalLegs = current.filter((leg) => !leg.isPrimary);

      if (primary?.country.alpha2 === country.alpha2) {
        if (primary) {
          return current;
        }

        return [createPrimaryLeg(country, null, null)];
      }

      return [
        createPrimaryLeg(country, null, null),
        ...additionalLegs.filter(
          (leg) => leg.country.alpha2 !== country.alpha2,
        ),
      ];
    });
  }, [country, tripType, visible]);

  const editingLeg = useMemo(
    () => schengenLegs.find((leg) => leg.id === editingLegId) ?? null,
    [editingLegId, schengenLegs],
  );

  const hasSingleTravelDates = travelStart != null && travelEnd != null;
  const canContinue =
    tripType === 'single'
      ? hasSingleTravelDates
      : tripType === 'multi'
        ? areAllLegsComplete(schengenLegs)
        : false;

  const calendarCountryName =
    editingLeg?.country.name ?? country?.name ?? 'Destination';
  const calendarInitialStart =
    tripType === 'multi' ? (editingLeg?.travelStart ?? null) : travelStart;
  const calendarInitialEnd =
    tripType === 'multi' ? (editingLeg?.travelEnd ?? null) : travelEnd;

  const handleTripTypeSelect = (nextTripType: TripType) => {
    setTripType(nextTripType);

    if (nextTripType === 'multi' && country) {
      setTravelStart(null);
      setTravelEnd(null);
      setSchengenLegs((current) => {
        const additionalLegs = current.filter((leg) => !leg.isPrimary);
        return [
          createPrimaryLeg(country, null, null),
          ...additionalLegs.map((leg) => ({
            ...leg,
            travelStart: null,
            travelEnd: null,
          })),
        ];
      });

      if (isStartApplication) {
        setTimeout(() => {
          scrollRef.current?.scrollTo({
            y: Math.max(0, multiSectionY.current - 12),
            animated: true,
          });
        }, 120);
      }
    }
  };

  const handleOpenCalendar = (legId?: string) => {
    if (isStartApplication && tripType == null) {
      setTripType('single');
      if (country) {
        syncPrimaryLeg(country, travelStart, travelEnd);
      }
    }

    if (tripType === 'multi') {
      setEditingLegId(legId ?? PRIMARY_LEG_ID);
    } else {
      setEditingLegId(null);
    }

    setCalendarVisible(true);
  };

  const openCalendarForLeg = (legId: string) => {
    setTimeout(() => {
      setEditingLegId(legId);
      setCalendarVisible(true);
    }, 280);
  };

  const handleCalendarConfirm = (start: Date, end: Date) => {
    if (tripType === 'multi' && editingLegId) {
      setSchengenLegs((current) =>
        current.map((leg) =>
          leg.id === editingLegId
            ? { ...leg, travelStart: start, travelEnd: end }
            : leg,
        ),
      );
    } else {
      setTravelStart(start);
      setTravelEnd(end);
    }

    setCalendarVisible(false);
    setEditingLegId(null);
  };

  const handleRemoveLeg = (legId: string) => {
    const leg = schengenLegs.find((item) => item.id === legId);
    if (!leg) {
      return;
    }

    if (leg.isPrimary) {
      setCountryPickerMode('replace-primary');
      setCountryPickerVisible(true);
      return;
    }

    setSchengenLegs((current) => current.filter((item) => item.id !== legId));
  };

  const handleCountryPick = (selectedCountry: Country) => {
    if (countryPickerMode === 'replace-primary') {
      setSchengenLegs((current) => {
        const additionalLegs = current.filter((leg) => !leg.isPrimary);
        return [
          createPrimaryLeg(selectedCountry, null, null),
          ...additionalLegs,
        ];
      });
      onPrimaryCountryChange?.(selectedCountry);
      setCountryPickerVisible(false);
      setCountryPickerMode('add');
      setCountrySearch('');
      openCalendarForLeg(PRIMARY_LEG_ID);
      return;
    }

    if (
      schengenLegs.some((leg) => leg.country.alpha2 === selectedCountry.alpha2)
    ) {
      setCountryPickerVisible(false);
      setCountrySearch('');
      return;
    }

    const newLegId = createLegId();

    setSchengenLegs((current) => [
      ...current,
      {
        id: newLegId,
        country: selectedCountry,
        travelStart: null,
        travelEnd: null,
        isPrimary: false,
      },
    ]);

    setCountryPickerVisible(false);
    setCountrySearch('');
    openCalendarForLeg(newLegId);
  };

  const handlePrimaryAction = () => {
    if (!tripType) {
      return;
    }

    if (tripType === 'single') {
      if (!travelStart || !travelEnd || !country) {
        return;
      }

      onContinue({
        tripType,
        travelStart,
        travelEnd,
        guideCountry: country,
        schengenLegs: [{ country, travelStart, travelEnd }],
      });
      return;
    }

    if (!areAllLegsComplete(schengenLegs)) {
      return;
    }

    const legsPayload = schengenLegs.map((leg) => ({
      country: leg.country,
      travelStart: leg.travelStart!,
      travelEnd: leg.travelEnd!,
    }));
    const starts = legsPayload.map((leg) => leg.travelStart);
    const ends = legsPayload.map((leg) => leg.travelEnd);
    const guideCountry =
      getMainDestinationCountry(schengenLegs) ?? legsPayload[0].country;

    onContinue({
      tripType,
      travelStart: new Date(Math.min(...starts.map((date) => date.getTime()))),
      travelEnd: new Date(Math.max(...ends.map((date) => date.getTime()))),
      guideCountry,
      schengenLegs: legsPayload,
    });
  };

  const usedCountryCodes = useMemo(() => {
    if (countryPickerMode === 'replace-primary') {
      return new Set(
        schengenLegs
          .filter((leg) => !leg.isPrimary)
          .map((leg) => leg.country.alpha2),
      );
    }

    return new Set(schengenLegs.map((leg) => leg.country.alpha2));
  }, [countryPickerMode, schengenLegs]);

  const selectableCountries = useMemo(
    () => countries.filter((item) => !usedCountryCodes.has(item.alpha2)),
    [countries, usedCountryCodes],
  );

  const entryDateLabel = travelStart ? formatTripBannerDate(travelStart) : null;
  const exitDateLabel = travelEnd ? formatTripBannerDate(travelEnd) : null;

  const startApplicationTripDates = useMemo(() => {
    if (!isStartApplication) {
      return null;
    }

    if (tripType === 'single' && travelStart && travelEnd) {
      return { start: travelStart, end: travelEnd };
    }

    if (tripType === 'multi' && areAllLegsComplete(schengenLegs)) {
      const starts = schengenLegs.map((leg) => leg.travelStart!.getTime());
      const ends = schengenLegs.map((leg) => leg.travelEnd!.getTime());
      return {
        start: new Date(Math.min(...starts)),
        end: new Date(Math.max(...ends)),
      };
    }

    return null;
  }, [isStartApplication, tripType, travelStart, travelEnd, schengenLegs]);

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
            accessibilityLabel="Close visa application sheet"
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
              ref={scrollRef}
              style={styles.sheetScroll}
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[
                styles.sheetContent,
                {
                  paddingHorizontal: HORIZONTAL_GUTTER,
                  paddingBottom: isStartApplication
                    ? 16
                    : footerSafePadding + 12,
                },
              ]}
            >
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  onPress={onClose}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={20} color="#8c95ac" />
                </Pressable>
              </View>

              {isStartApplication ? (
                <View style={styles.startApplicationHeader}>
                  <Text style={styles.startApplicationTitle}>
                    Start Your Visa Application
                  </Text>
                  <Text style={styles.startApplicationSubtitle}>
                    Choose your travel type and add your travel dates to get
                    started.
                  </Text>
                </View>
              ) : (
                <Text style={styles.title}>
                  Where Would you like to Begin ?
                </Text>
              )}

              <Text
                style={[
                  styles.sectionLabel,
                  isStartApplication && styles.sectionLabelSpaced,
                ]}
              >
                Travel Trip
              </Text>

              <View style={styles.tripTypeRow}>
                <TripTypeCard
                  title="Single Country"
                  subtitle="Apply for a visa to one destination country"
                  selected={tripType === 'single'}
                  compact={useCompactTripCards}
                  illustration={
                    <SingleCountryIllustration
                      width={useCompactTripCards ? 128 : 152}
                      height={useCompactTripCards ? 88 : 114}
                      style={styles.tripIllustrationBleed}
                    />
                  }
                  onPress={() => handleTripTypeSelect('single')}
                />
                <View style={{ width: 10 }} />
                <TripTypeCard
                  title={
                    isStartApplication
                      ? 'Multi-Country Trip'
                      : 'Multi-country Schengen Visa'
                  }
                  subtitle={
                    tripType === 'multi'
                      ? 'Add each country and select travel dates'
                      : 'Visiting multiple Schengen countries'
                  }
                  selected={tripType === 'multi'}
                  compact={useCompactTripCards}
                  illustration={
                    <MultiCountryIllustration
                      width={useCompactTripCards ? 128 : 152}
                      height={useCompactTripCards ? 88 : 114}
                      style={styles.tripIllustrationBleed}
                    />
                  }
                  onPress={() => handleTripTypeSelect('multi')}
                />
              </View>

              {isStartApplication ? null : <DashedDivider />}

              {tripType === 'multi' ? (
                <>
                  {isStartApplication ? (
                    <Text
                      style={[styles.sectionLabel, styles.sectionLabelSpaced]}
                    >
                      Your Trip
                    </Text>
                  ) : null}
                  <View
                    onLayout={(event) => {
                      multiSectionY.current = event.nativeEvent.layout.y;
                    }}
                  >
                    <MultiCountryTripSection
                      legs={schengenLegs}
                      compact={isStartApplication}
                      hideSectionTitle={isStartApplication}
                      onOpenCalendar={handleOpenCalendar}
                      onRemoveLeg={handleRemoveLeg}
                      onAddCountry={() => {
                        setCountryPickerMode('add');
                        setCountryPickerVisible(true);
                      }}
                    />
                  </View>

                  {isStartApplication && startApplicationTripDates ? (
                    <TripDurationBanner
                      start={startApplicationTripDates.start}
                      end={startApplicationTripDates.end}
                    />
                  ) : null}
                </>
              ) : isStartApplication ? (
                <>
                  <Text
                    style={[styles.sectionLabel, styles.sectionLabelSpaced]}
                  >
                    Travel Date
                  </Text>
                  <View style={styles.dateFieldRow}>
                    <DatePickerField
                      label="Entry Date"
                      value={entryDateLabel}
                      onPress={() => handleOpenCalendar()}
                    />
                    <DatePickerField
                      label="Exit Date"
                      value={exitDateLabel}
                      onPress={() => handleOpenCalendar()}
                    />
                  </View>

                  {startApplicationTripDates ? (
                    <TripDurationBanner
                      start={startApplicationTripDates.start}
                      end={startApplicationTripDates.end}
                    />
                  ) : null}
                </>
              ) : (
                <>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleOpenCalendar()}
                    style={styles.travelDatesHeader}
                  >
                    <View style={styles.travelDatesIconWrap}>
                      <Ionicons
                        name="calendar-outline"
                        size={24}
                        color="#386EFF"
                      />
                    </View>
                    <View style={styles.travelDatesCopy}>
                      <Text style={styles.travelDatesTitle}>Travel Dates</Text>
                      <Text style={styles.travelDatesSubtitle}>
                        When are you planning to travel?
                      </Text>
                    </View>
                  </Pressable>

                  {hasSingleTravelDates ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleOpenCalendar()}
                      style={styles.selectedDatesField}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={18}
                        color="#386EFF"
                      />
                      <Text style={styles.selectedDatesText}>
                        {formatTravelDateRange(travelStart!, travelEnd!)}
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#386EFF"
                      />
                    </Pressable>
                  ) : null}
                </>
              )}

              <View style={styles.footerSpacer} />

              {!isStartApplication && canContinue ? (
                <Button
                  label="View Visa Requirement"
                  variant="primary"
                  rightIcon="arrow-forward"
                  onPress={handlePrimaryAction}
                />
              ) : !isStartApplication ? (
                <Pressable
                  accessibilityRole="button"
                  disabled
                  style={styles.disabledCta}
                >
                  <Ionicons name="calendar-outline" size={18} color="#b8c2d9" />
                  <Text style={styles.disabledCtaText}>
                    Start My visa Application
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color="#b8c2d9" />
                </Pressable>
              ) : null}
            </ScrollView>

            {isStartApplication ? (
              <View
                style={[
                  styles.stickyFooter,
                  {
                    paddingHorizontal: HORIZONTAL_GUTTER,
                    paddingBottom: footerSafePadding + 8,
                  },
                ]}
              >
                <Button
                  label="Continue"
                  variant="primary"
                  disabled={!canContinue}
                  onPress={handlePrimaryAction}
                />
              </View>
            ) : null}
          </Animated.View>
        </View>
      </Modal>

      <TravelDatesCalendarModal
        key={tripType === 'multi' ? `leg-${editingLegId ?? 'none'}` : 'single'}
        visible={calendarVisible}
        countryName={calendarCountryName}
        initialStart={calendarInitialStart}
        initialEnd={calendarInitialEnd}
        onClose={() => {
          setCalendarVisible(false);
          setEditingLegId(null);
        }}
        onConfirm={handleCalendarConfirm}
      />

      <CountrySelectorModal
        visible={countryPickerVisible}
        title={
          countryPickerMode === 'replace-primary'
            ? 'Change primary country'
            : 'Add Schengen country'
        }
        subtitle={
          countryPickerMode === 'replace-primary'
            ? 'Select the main country for your Schengen trip.'
            : 'Select another country you plan to visit.'
        }
        countries={selectableCountries}
        loading={countriesLoading}
        errorMessage={
          countriesError
            ? (error?.message ?? 'Failed to load countries.')
            : null
        }
        searchQuery={countrySearch}
        onSearchQueryChange={setCountrySearch}
        onSelectCountry={handleCountryPick}
        onClose={() => {
          setCountryPickerVisible(false);
          setCountryPickerMode('add');
          setCountrySearch('');
        }}
        onRetry={() => void refetch()}
      />
    </>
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
    flexDirection: 'column',
  },
  sheetScroll: {
    flex: 1,
  },
  stickyFooter: {
    borderTopWidth: 1,
    borderTopColor: '#e8ecf5',
    backgroundColor: '#fff',
    paddingTop: 12,
  },
  sheetContent: {
    flexGrow: 1,
    paddingTop: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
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
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 18,
  },
  startApplicationHeader: {
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  startApplicationTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  startApplicationSubtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#737780',
    textAlign: 'center',
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  sectionLabelSpaced: {
    marginTop: 20,
  },
  dateFieldRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateFieldBlock: {
    flex: 1,
  },
  dateFieldLabel: {
    marginBottom: 8,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  dateField: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
  },
  dateFieldText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  dateFieldPlaceholder: {
    color: '#8c95ac',
    fontFamily: 'Inter_400Regular',
  },
  tripDurationBanner: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    backgroundColor: '#e8f7ee',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  tripDurationIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#d4f0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripDurationEditBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#e8f7ee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripDurationCopy: {
    flex: 1,
    minWidth: 0,
  },
  tripDurationTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  tripDurationDates: {
    marginTop: 2,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  tripTypeRow: {
    flexDirection: 'row',
  },
  dashedDividerWrap: {
    marginVertical: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  dash: {
    width: 6,
    height: 1,
    backgroundColor: '#d5dced',
  },
  travelDatesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  travelDatesIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#e8f0ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripIllustrationBleed: {
    position: 'absolute',
    left: -42,
    bottom: -4,
  },
  travelDatesCopy: {
    flex: 1,
  },
  travelDatesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  travelDatesSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: '#8c95ac',
  },
  selectedDatesField: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#b8ccff',
    borderRadius: 14,
    backgroundColor: '#eef3ff',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  selectedDatesText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#386EFF',
  },
  footerSpacer: {
    minHeight: 28,
    flexGrow: 1,
  },
  disabledCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e3e8f4',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    opacity: 0.95,
  },
  disabledCtaText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#b8c2d9',
  },
});
