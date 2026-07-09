import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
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
import { toDateKey } from '@/features/onboarding/utils/formatTravelDateRange';

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.78;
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
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

type CalendarCell = {
  date: Date;
  inMonth: boolean;
};

type PickerMode = 'days' | 'monthYear';

type SingleDateCalendarModalProps = {
  visible: boolean;
  title: string;
  initialDate?: Date | null;
  minDate?: Date | null;
  maxDate?: Date | null;
  onClose: () => void;
  onConfirm: (date: Date) => void;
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

function isDateDisabled(
  date: Date,
  minDate?: Date | null,
  maxDate?: Date | null,
): boolean {
  const time = startOfDay(date).getTime();

  if (minDate && time < startOfDay(minDate).getTime()) {
    return true;
  }

  if (maxDate && time > startOfDay(maxDate).getTime()) {
    return true;
  }

  return false;
}

function isMonthDisabled(
  year: number,
  month: number,
  minDate?: Date | null,
  maxDate?: Date | null,
): boolean {
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);

  if (minDate && monthEnd.getTime() < startOfDay(minDate).getTime()) {
    return true;
  }

  if (maxDate && monthStart.getTime() > startOfDay(maxDate).getTime()) {
    return true;
  }

  return false;
}

function getYearRange(minDate?: Date | null, maxDate?: Date | null): number[] {
  const currentYear = new Date().getFullYear();
  const startYear = minDate?.getFullYear() ?? currentYear - 100;
  const endYear = maxDate?.getFullYear() ?? currentYear + 15;
  const years: number[] = [];

  for (let year = endYear; year >= startYear; year -= 1) {
    years.push(year);
  }

  return years;
}

function getInitialViewedMonth(initialDate: Date | null | undefined): Date {
  if (initialDate) {
    return new Date(initialDate.getFullYear(), initialDate.getMonth(), 1);
  }

  const today = startOfDay(new Date());
  return new Date(today.getFullYear(), today.getMonth(), 1);
}

export function SingleDateCalendarModal({
  visible,
  title,
  initialDate = null,
  minDate = null,
  maxDate = null,
  onClose,
  onConfirm,
}: SingleDateCalendarModalProps) {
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

  const [pickerMode, setPickerMode] = useState<PickerMode>('days');
  const [viewedMonth, setViewedMonth] = useState(() =>
    getInitialViewedMonth(initialDate),
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    initialDate ? startOfDay(initialDate) : null,
  );

  const years = useMemo(
    () => getYearRange(minDate, maxDate),
    [minDate, maxDate],
  );

  useEffect(() => {
    if (!visible) {
      return;
    }

    setPickerMode('days');
    setViewedMonth(getInitialViewedMonth(initialDate));
    setSelectedDate(initialDate ? startOfDay(initialDate) : null);
  }, [visible, initialDate]);

  const viewedYear = viewedMonth.getFullYear();
  const viewedMonthIndex = viewedMonth.getMonth();

  const monthCells = useMemo(
    () => buildMonthGrid(viewedYear, viewedMonthIndex),
    [viewedYear, viewedMonthIndex],
  );

  const calendarGridWidth =
    overlayWidth - HORIZONTAL_GUTTER * 2 - CALENDAR_CARD_PADDING * 2;
  const dayCellWidth = (calendarGridWidth - CALENDAR_DAY_GAP * 6) / 7;

  const handleSelectYear = (year: number) => {
    setViewedMonth(new Date(year, viewedMonthIndex, 1));
  };

  const handleSelectMonth = (month: number) => {
    setViewedMonth(new Date(viewedYear, month, 1));
    setPickerMode('days');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View
        style={[styles.overlay, { width: overlayWidth, height: overlayHeight }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close calendar"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <Animated.View
          entering={SlideInDown.duration(260)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheet,
            {
              width: overlayWidth,
              height: sheetHeight,
              borderTopLeftRadius: SHEET_RADIUS,
              borderTopRightRadius: SHEET_RADIUS,
              paddingBottom: footerSafePadding,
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

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>
            Select a date or type it in the field
          </Text>

          <View style={styles.calendarCard}>
            <View style={styles.monthHeader}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setPickerMode((current) =>
                    current === 'days' ? 'monthYear' : 'days',
                  )
                }
                style={styles.monthYearButton}
              >
                <Text style={styles.monthLabel}>
                  {MONTH_NAMES[viewedMonthIndex]} {viewedYear}
                </Text>
                <Ionicons
                  name={
                    pickerMode === 'monthYear' ? 'chevron-up' : 'chevron-down'
                  }
                  size={16}
                  color="#386EFF"
                />
              </Pressable>

              {pickerMode === 'days' ? (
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
                    <Ionicons name="chevron-back" size={18} color="#1a1a2e" />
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
              ) : null}
            </View>

            {pickerMode === 'monthYear' ? (
              <View style={styles.monthYearPicker}>
                <Text style={styles.pickerSectionTitle}>Year</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.yearRow}
                >
                  {years.map((year) => {
                    const selected = year === viewedYear;

                    return (
                      <Pressable
                        key={year}
                        accessibilityRole="button"
                        onPress={() => handleSelectYear(year)}
                        style={[
                          styles.yearChip,
                          selected && styles.yearChipSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.yearChipText,
                            selected && styles.yearChipTextSelected,
                          ]}
                        >
                          {year}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Text style={styles.pickerSectionTitle}>Month</Text>
                <View style={styles.monthGrid}>
                  {MONTH_SHORT.map((label, month) => {
                    const disabled = isMonthDisabled(
                      viewedYear,
                      month,
                      minDate,
                      maxDate,
                    );
                    const selected = month === viewedMonthIndex;

                    return (
                      <Pressable
                        key={label}
                        accessibilityRole="button"
                        disabled={disabled}
                        onPress={() => handleSelectMonth(month)}
                        style={[
                          styles.monthChip,
                          selected && styles.monthChipSelected,
                          disabled && styles.monthChipDisabled,
                        ]}
                      >
                        <Text
                          style={[
                            styles.monthChipText,
                            selected && styles.monthChipTextSelected,
                            disabled && styles.monthChipTextDisabled,
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <>
                <View style={styles.weekdayRow}>
                  {WEEKDAY_LABELS.map((label, index) => (
                    <Text key={`${label}-${index}`} style={styles.weekdayLabel}>
                      {label}
                    </Text>
                  ))}
                </View>

                <View style={[styles.daysGrid, { gap: CALENDAR_DAY_GAP }]}>
                  {monthCells.map(({ date, inMonth }, index) => {
                    const disabled = isDateDisabled(date, minDate, maxDate);
                    const isSelected =
                      selectedDate != null && isSameDay(date, selectedDate);

                    return (
                      <Pressable
                        key={`${toDateKey(date)}-${inMonth ? 'in' : 'out'}-${index}`}
                        accessibilityRole="button"
                        disabled={disabled}
                        onPress={() => setSelectedDate(startOfDay(date))}
                        style={[styles.dayCell, { width: dayCellWidth }]}
                      >
                        <View
                          style={[
                            styles.dayInner,
                            isSelected && styles.dayInnerSelected,
                            disabled && styles.dayInnerDisabled,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayText,
                              !inMonth && styles.dayTextOutsideMonth,
                              disabled && styles.dayTextDisabled,
                              isSelected && styles.dayTextSelected,
                            ]}
                          >
                            {date.getDate()}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </View>

          <View style={styles.footer}>
            <Button
              label="Confirm Date"
              variant="primary"
              disabled={selectedDate == null}
              onPress={() => {
                if (selectedDate) {
                  onConfirm(selectedDate);
                }
              }}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    backgroundColor: '#fff',
    paddingHorizontal: HORIZONTAL_GUTTER,
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f5fa',
  },
  title: {
    fontSize: 22,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    marginBottom: 16,
  },
  calendarCard: {
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    backgroundColor: '#fff',
    padding: CALENDAR_CARD_PADDING,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  monthYearButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  monthLabel: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  monthNav: {
    flexDirection: 'row',
    gap: 8,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f5fa',
  },
  monthYearPicker: {
    gap: 12,
  },
  pickerSectionTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  yearRow: {
    gap: 8,
    paddingVertical: 4,
  },
  yearChip: {
    minWidth: 72,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#f8faff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  yearChipSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  yearChipText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  yearChipTextSelected: {
    color: '#fff',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  monthChip: {
    width: '30%',
    minWidth: 88,
    flexGrow: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#f8faff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthChipSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  monthChipDisabled: {
    opacity: 0.45,
  },
  monthChipText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  monthChipTextSelected: {
    color: '#fff',
  },
  monthChipTextDisabled: {
    color: '#c2c9d8',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    marginBottom: 4,
  },
  dayInner: {
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8faff',
  },
  dayInnerSelected: {
    backgroundColor: '#386EFF',
  },
  dayInnerDisabled: {
    backgroundColor: '#f3f5fa',
    opacity: 0.55,
  },
  dayText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  dayTextOutsideMonth: {
    color: '#c2c9d8',
  },
  dayTextDisabled: {
    color: '#c2c9d8',
  },
  dayTextSelected: {
    color: '#fff',
  },
  footer: {
    marginTop: 20,
  },
});
