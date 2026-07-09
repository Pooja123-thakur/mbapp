import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { toDateKey } from '@/features/onboarding/utils/formatTravelDateRange';

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.9;
const HORIZONTAL_GUTTER = 20;
const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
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

type TravelDatesCalendarModalProps = {
  visible: boolean;
  countryName: string;
  initialStart: Date | null;
  initialEnd: Date | null;
  onClose: () => void;
  onConfirm: (start: Date, end: Date) => void;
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

function isBetween(date: Date, start: Date, end: Date): boolean {
  const time = startOfDay(date).getTime();
  return time > startOfDay(start).getTime() && time < startOfDay(end).getTime();
}

function isPastDate(day: Date, today: Date): boolean {
  return startOfDay(day).getTime() < startOfDay(today).getTime();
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

function getInitialViewedMonth(initialStart: Date | null): Date {
  const today = startOfDay(new Date());

  if (initialStart && !isPastDate(initialStart, today)) {
    return new Date(initialStart.getFullYear(), initialStart.getMonth(), 1);
  }

  return new Date(today.getFullYear(), today.getMonth(), 1);
}

export function TravelDatesCalendarModal({
  visible,
  countryName,
  initialStart,
  initialEnd,
  onClose,
  onConfirm,
}: TravelDatesCalendarModalProps) {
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

  const today = useMemo(() => startOfDay(new Date()), []);

  const [viewedMonth, setViewedMonth] = useState(() =>
    getInitialViewedMonth(initialStart),
  );
  const [rangeStart, setRangeStart] = useState<Date | null>(initialStart);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(initialEnd);

  useEffect(() => {
    if (!visible) {
      return;
    }

    setViewedMonth(getInitialViewedMonth(initialStart));
    setRangeStart(initialStart);
    setRangeEnd(initialEnd);
  }, [visible, initialStart, initialEnd]);

  const monthCells = useMemo(
    () => buildMonthGrid(viewedMonth.getFullYear(), viewedMonth.getMonth()),
    [viewedMonth],
  );

  const viewedMonthStart = new Date(
    viewedMonth.getFullYear(),
    viewedMonth.getMonth(),
    1,
  );
  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const canGoPrevious = viewedMonthStart > currentMonthStart;

  const canConfirm =
    rangeStart != null &&
    rangeEnd != null &&
    !isPastDate(rangeStart, today) &&
    !isPastDate(rangeEnd, today);

  const handleDayPress = (day: Date) => {
    if (isPastDate(day, today)) {
      return;
    }

    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(day);
      setRangeEnd(null);
      return;
    }

    if (isSameDay(day, rangeStart)) {
      setRangeEnd(day);
      return;
    }

    if (startOfDay(day).getTime() < startOfDay(rangeStart).getTime()) {
      setRangeEnd(rangeStart);
      setRangeStart(day);
      return;
    }

    setRangeEnd(day);
  };

  const goToPreviousMonth = () => {
    if (!canGoPrevious) {
      return;
    }

    setViewedMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
    );
  };

  const goToNextMonth = () => {
    setViewedMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
    );
  };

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
          accessibilityLabel="Close travel dates"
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
          <View
            style={[styles.sheetBody, { paddingHorizontal: HORIZONTAL_GUTTER }]}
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

            <Text style={styles.title}>{countryName} . (Travel Dates)</Text>
            <Text style={styles.subtitle}>
              Tap your departure date then return date
            </Text>

            <View style={styles.calendarCard}>
              <View style={styles.monthHeader}>
                <Pressable
                  accessibilityRole="button"
                  onPress={goToPreviousMonth}
                  disabled={!canGoPrevious}
                  style={[
                    styles.navButton,
                    !canGoPrevious && styles.navButtonDisabled,
                  ]}
                >
                  <Ionicons
                    name="chevron-back"
                    size={18}
                    color={canGoPrevious ? '#1a1a2e' : '#c5ccdf'}
                  />
                </Pressable>

                <View style={styles.monthLabelRow}>
                  <Text style={styles.monthLabel}>
                    {MONTH_NAMES[viewedMonth.getMonth()]}
                  </Text>
                  <Ionicons name="chevron-down" size={14} color="#8c95ac" />
                  <Text style={[styles.monthLabel, styles.yearLabel]}>
                    {viewedMonth.getFullYear()}
                  </Text>
                  <Ionicons name="chevron-down" size={14} color="#8c95ac" />
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={goToNextMonth}
                  style={styles.navButton}
                >
                  <Ionicons name="chevron-forward" size={18} color="#1a1a2e" />
                </Pressable>
              </View>

              <View style={styles.weekdayRow}>
                {WEEKDAY_LABELS.map((label, index) => (
                  <Text key={`${label}-${index}`} style={styles.weekdayLabel}>
                    {label}
                  </Text>
                ))}
              </View>

              <View style={styles.daysGrid}>
                {monthCells.map(({ date, inMonth }, index) => {
                  const disabled = isPastDate(date, today);
                  const isStart =
                    rangeStart != null && isSameDay(date, rangeStart);
                  const isEnd = rangeEnd != null && isSameDay(date, rangeEnd);
                  const inRange =
                    !disabled &&
                    rangeStart != null &&
                    rangeEnd != null &&
                    isBetween(date, rangeStart, rangeEnd);
                  const isEndpoint = isStart || isEnd;
                  const showRangeBand = inRange || isEndpoint;

                  return (
                    <Pressable
                      key={`${toDateKey(date)}-${inMonth ? 'in' : 'out'}-${index}`}
                      accessibilityRole="button"
                      accessibilityState={{ disabled }}
                      disabled={disabled}
                      onPress={() => handleDayPress(date)}
                      style={styles.dayCell}
                    >
                      {showRangeBand && !disabled ? (
                        <View
                          style={[
                            styles.dayRangeBand,
                            isStart && styles.dayRangeBandStart,
                            isEnd && styles.dayRangeBandEnd,
                            isEndpoint && styles.dayRangeBandEndpoint,
                          ]}
                        />
                      ) : null}
                      <View
                        style={[
                          styles.dayInner,
                          isEndpoint && styles.dayInnerSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            !inMonth && styles.dayTextOutsideMonth,
                            disabled && styles.dayTextDisabled,
                            (inRange || isEndpoint) &&
                              !disabled &&
                              styles.dayTextInRange,
                            isEndpoint && styles.dayTextSelected,
                          ]}
                        >
                          {date.getDate()}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={{ flex: 1 }} />

            <View style={{ paddingBottom: footerSafePadding }}>
              <Button
                label="Confirm Date"
                variant="primary"
                disabled={!canConfirm}
                onPress={() => {
                  if (!rangeStart || !rangeEnd) {
                    return;
                  }

                  onConfirm(rangeStart, rangeEnd);
                }}
              />
            </View>
          </View>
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
    flex: 1,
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
  calendarCard: {
    marginTop: 20,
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
  navButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#f5f7fc',
  },
  navButtonDisabled: {
    backgroundColor: '#f8f9fc',
  },
  monthLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  monthLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  yearLabel: {
    marginLeft: 8,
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
    width: `${100 / 7}%`,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dayRangeBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 5,
    bottom: 5,
    backgroundColor: '#e8f0ff',
  },
  dayRangeBandStart: {
    left: 4,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  dayRangeBandEnd: {
    right: 4,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  dayRangeBandEndpoint: {
    backgroundColor: '#386EFF',
  },
  dayInner: {
    width: 34,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    zIndex: 1,
  },
  dayInnerSelected: {
    backgroundColor: 'transparent',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a2e',
  },
  dayTextOutsideMonth: {
    color: '#b8c2d9',
  },
  dayTextDisabled: {
    color: '#d5dced',
  },
  dayTextInRange: {
    color: '#386EFF',
  },
  dayTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
});
