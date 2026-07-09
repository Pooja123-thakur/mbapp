import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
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

import { getVisaAppointmentCalendar } from '@/api/services/visaDetails';
import { Button } from '@/components/ui/button';
import { AppointmentTimingIcon } from '@/features/onboarding/components/appointment-timing-icon';
import {
  APPOINTMENT_SLOTS_BY_CITY,
  APPOINTMENT_TIMING_OPTIONS,
  type AppointmentCity,
  type AppointmentSlotDay,
  type AppointmentTiming,
} from '@/features/onboarding/constants/appointmentCities';
import { toDateKey } from '@/features/onboarding/utils/formatTravelDateRange';
import { mapAvailableDatesToSlotDays } from '@/features/onboarding/utils/mapVisaCentersToCities';

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.92;
const HORIZONTAL_GUTTER = 20;
const CALENDAR_CARD_PADDING = 14;
const CALENDAR_DAY_GAP = 4;
const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

type CalendarCell = {
  date: Date;
  inMonth: boolean;
};

type VfsAppointmentModalProps = {
  visible: boolean;
  city: AppointmentCity | null;
  /** Destination ISO alpha-2 — enables live calendar dates from backend. */
  destinationCountryCode?: string | null;
  /** Residence ISO alpha-2 (defaults to IN). */
  residencyCountryCode?: string | null;
  onClose: () => void;
  onContinue: (payload: {
    cityId: string;
    date: Date;
    timing: AppointmentTiming;
    slots: number;
  }) => void;
};

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const cells: CalendarCell[] = [];

  for (let index = startWeekday - 1; index >= 0; index -= 1) {
    cells.push({
      date: new Date(year, month - 1, daysInPreviousMonth - index),
      inMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      date: new Date(year, month, day),
      inMonth: true,
    });
  }

  let trailingDay = 1;
  while (cells.length % 7 !== 0) {
    cells.push({
      date: new Date(year, month + 1, trailingDay),
      inMonth: false,
    });
    trailingDay += 1;
  }

  return cells;
}

function findSlotForDate(slots: AppointmentSlotDay[], date: Date) {
  return slots.find(
    (slot) =>
      slot.year === date.getFullYear() &&
      slot.month === date.getMonth() &&
      slot.day === date.getDate(),
  );
}

export function VfsAppointmentModal({
  visible,
  city,
  destinationCountryCode,
  residencyCountryCode = 'IN',
  onClose,
  onContinue,
}: VfsAppointmentModalProps) {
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

  const destinationCode = (destinationCountryCode ?? '').toUpperCase();
  const residencyCode = (residencyCountryCode ?? 'IN').toUpperCase();
  const centerId = city?.id != null ? Number(city.id) : NaN;
  const hasNumericCenter = Number.isFinite(centerId) && centerId > 0;
  /** Country-level calendar works even when per-center counts are 0 in DB. */
  const canFetchLive = visible && destinationCode.length === 2;

  const calendarQuery = useQuery({
    queryKey: [
      'visa',
      'calendar',
      destinationCode,
      residencyCode,
      hasNumericCenter ? centerId : 'all',
      'tourist',
    ],
    queryFn: async () => {
      // Prefer center-specific dates; many scrape rows are country-level only,
      // so fall back to the unfiltered calendar when the center has none.
      if (hasNumericCenter) {
        const byCenter = await getVisaAppointmentCalendar({
          destinationCountryCode: destinationCode,
          fromCountryCode: residencyCode,
          visaCategory: 'tourist',
          centerId,
        });
        if (byCenter.available_dates.length > 0) {
          return byCenter;
        }
      }

      return getVisaAppointmentCalendar({
        destinationCountryCode: destinationCode,
        fromCountryCode: residencyCode,
        visaCategory: 'tourist',
        centerId: null,
      });
    },
    enabled: canFetchLive,
    staleTime: 1000 * 60,
    retry: 1,
  });

  const liveSlots = useMemo(
    () =>
      mapAvailableDatesToSlotDays(calendarQuery.data?.available_dates ?? []),
    [calendarQuery.data?.available_dates],
  );

  const mockSlots = useMemo(
    () => (city ? (APPOINTMENT_SLOTS_BY_CITY[city.id] ?? []) : []),
    [city],
  );

  // Live API dates win; mock only when API not used / returned nothing.
  const citySlots: AppointmentSlotDay[] =
    liveSlots.length > 0 ? liveSlots : canFetchLive ? [] : mockSlots;

  const isLoadingDates = canFetchLive && calendarQuery.isLoading;

  const initialMonth = useMemo(() => {
    const firstSlot = citySlots[0];
    if (firstSlot) {
      return new Date(firstSlot.year, firstSlot.month, 1);
    }

    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }, [citySlots]);

  const [viewedMonth, setViewedMonth] = useState(initialMonth);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTiming, setSelectedTiming] =
    useState<AppointmentTiming | null>(null);

  const scrollRef = useRef<ScrollView>(null);
  const timingSectionY = useRef(0);

  useEffect(() => {
    if (!visible || !city) {
      return;
    }

    setViewedMonth(initialMonth);
    setSelectedDate(null);
    setSelectedTiming(null);
  }, [visible, city, initialMonth]);

  useEffect(() => {
    if (!visible || selectedDate == null) {
      return;
    }

    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, timingSectionY.current - 16),
        animated: true,
      });
    }, 180);

    return () => clearTimeout(timer);
  }, [selectedDate, visible]);

  const handleSelectDate = (date: Date) => {
    setSelectedDate(startOfDay(date));
    setSelectedTiming(null);
  };

  const monthCells = useMemo(
    () => buildMonthGrid(viewedMonth.getFullYear(), viewedMonth.getMonth()),
    [viewedMonth],
  );

  const canContinue = selectedDate != null && selectedTiming != null;

  const calendarGridWidth =
    overlayWidth - HORIZONTAL_GUTTER * 2 - CALENDAR_CARD_PADDING * 2;
  const dayCellWidth = (calendarGridWidth - CALENDAR_DAY_GAP * 6) / 7;

  if (!city) {
    return null;
  }

  return (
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
          accessibilityLabel="Close appointment slots"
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
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.sheetBody,
              {
                paddingHorizontal: HORIZONTAL_GUTTER,
                paddingBottom: footerSafePadding + 16,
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

            <Text style={styles.title}>{city.name} VFS Centre</Text>
            <Text style={styles.subtitle}>Available appointment dates</Text>

            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>
                {canFetchLive
                  ? isLoadingDates
                    ? 'Fetching live availability…'
                    : liveSlots.length > 0
                      ? 'Live availability from Visa Centers'
                      : 'No live dates for this center'
                  : 'Demo availability (connect API for live dates)'}
              </Text>
              <Ionicons
                name="information-circle-outline"
                size={14}
                color="#1f9d55"
              />
            </View>

            <View style={styles.calendarCard}>
              {isLoadingDates ? (
                <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                  <ActivityIndicator color="#386EFF" />
                  <Text
                    style={{
                      marginTop: 10,
                      fontSize: 13,
                      color: '#8c95ac',
                    }}
                  >
                    Loading available dates…
                  </Text>
                </View>
              ) : (
                <>
                  <View style={styles.monthHeader}>
                    <Text style={styles.monthLabel}>
                      {MONTH_NAMES[viewedMonth.getMonth()]}{' '}
                      {viewedMonth.getFullYear()}
                    </Text>

                    <View style={styles.monthNav}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() =>
                          setViewedMonth(
                            (current) =>
                              new Date(
                                current.getFullYear(),
                                current.getMonth() - 1,
                                1,
                              ),
                          )
                        }
                        style={styles.navButton}
                      >
                        <Ionicons
                          name="chevron-back"
                          size={18}
                          color="#1a1a2e"
                        />
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() =>
                          setViewedMonth(
                            (current) =>
                              new Date(
                                current.getFullYear(),
                                current.getMonth() + 1,
                                1,
                              ),
                          )
                        }
                        style={styles.navButton}
                      >
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#1a1a2e"
                        />
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.weekdayRow}>
                    {WEEKDAY_LABELS.map((label) => (
                      <Text key={label} style={styles.weekdayLabel}>
                        {label}
                      </Text>
                    ))}
                  </View>

                  <View style={[styles.daysGrid, { gap: CALENDAR_DAY_GAP }]}>
                    {monthCells.map(({ date, inMonth }, index) => {
                      const slot = findSlotForDate(citySlots, date);
                      const hasSlots = slot != null && slot.slots > 0;
                      const isSelected =
                        selectedDate != null && isSameDay(date, selectedDate);

                      return (
                        <Pressable
                          key={`${toDateKey(date)}-${inMonth ? 'in' : 'out'}-${index}`}
                          accessibilityRole="button"
                          disabled={!hasSlots}
                          onPress={() => handleSelectDate(date)}
                          style={[styles.dayCell, { width: dayCellWidth }]}
                        >
                          <View
                            style={[
                              styles.dayInner,
                              hasSlots && styles.dayInnerAvailable,
                              isSelected && styles.dayInnerSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dayText,
                                !inMonth && styles.dayTextOutsideMonth,
                                !hasSlots && styles.dayTextDisabled,
                                hasSlots && styles.dayTextAvailable,
                                isSelected && styles.dayTextSelected,
                              ]}
                            >
                              {date.getDate()}
                            </Text>
                            {hasSlots ? (
                              <Text
                                style={[
                                  styles.slotText,
                                  isSelected && styles.slotTextSelected,
                                ]}
                              >
                                {slot.slots} slots
                              </Text>
                            ) : null}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </View>

            <View
              onLayout={(event) => {
                timingSectionY.current = event.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.sectionTitle}>
                Preferred Appointment timing
              </Text>
              <View style={styles.timingGrid}>
                {APPOINTMENT_TIMING_OPTIONS.map((option) => {
                  const selected = selectedTiming === option.key;

                  return (
                    <Pressable
                      key={option.key}
                      accessibilityRole="button"
                      onPress={() => setSelectedTiming(option.key)}
                      style={[
                        styles.timingCard,
                        option.key === 'anytime' && styles.timingCardFullWidth,
                        selected && styles.timingCardSelected,
                      ]}
                    >
                      <AppointmentTimingIcon timing={option.key} size={32} />
                      <Text
                        style={[
                          styles.timingLabel,
                          selected && styles.timingLabelSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Button
              label="Continue"
              variant="primary"
              disabled={!canContinue}
              onPress={() => {
                if (!selectedDate || !selectedTiming) {
                  return;
                }

                const slot = findSlotForDate(citySlots, selectedDate);
                onContinue({
                  cityId: city.id,
                  date: selectedDate,
                  timing: selectedTiming,
                  slots: slot?.slots ?? 0,
                });
              }}
            />

            <View style={styles.trustRow}>
              <View style={styles.trustItem}>
                <Ionicons
                  name="lock-closed-outline"
                  size={14}
                  color="#8c95ac"
                />
                <Text style={styles.trustText}>Secure payment</Text>
              </View>
              <View style={styles.trustItem}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={14}
                  color="#8c95ac"
                />
                <Text style={styles.trustText}>100% safe</Text>
              </View>
              <View style={styles.trustItem}>
                <Ionicons name="time-outline" size={14} color="#8c95ac" />
                <Text style={styles.trustText}>Cancel anytime</Text>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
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
    paddingTop: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: '#8c95ac',
  },
  liveBadge: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#e8f7ee',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#1f9d55',
  },
  liveText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1f9d55',
  },
  calendarCard: {
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 18,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  monthNav: {
    flexDirection: 'row',
    gap: 8,
  },
  navButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#f5f7fc',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: '#8c95ac',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  dayInner: {
    width: '100%',
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 2,
    paddingVertical: 4,
  },
  dayInnerAvailable: {
    borderWidth: 1,
    borderColor: '#b8ccff',
    backgroundColor: '#f7faff',
  },
  dayInnerSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  dayTextOutsideMonth: {
    color: '#b8c2d9',
  },
  dayTextDisabled: {
    color: '#d5dced',
  },
  dayTextAvailable: {
    color: '#386EFF',
  },
  dayTextSelected: {
    color: '#fff',
  },
  slotText: {
    marginTop: 2,
    fontSize: 9,
    fontWeight: '600',
    color: '#386EFF',
  },
  slotTextSelected: {
    color: '#fff',
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 12,
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  timingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  timingCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  timingCardFullWidth: {
    width: '100%',
  },
  timingCardSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  timingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  timingLabelSelected: {
    color: '#fff',
  },
  trustRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustText: {
    fontSize: 11,
    color: '#8c95ac',
  },
});
