import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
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
import {
  type AppointmentSlotsFilters,
  DEFAULT_APPOINTMENT_SLOTS_FILTERS,
  SLOT_AVAILABILITY_OPTIONS,
  SLOT_DESTINATION_OPTIONS,
  SLOT_EMBASSY_LOCATION_OPTIONS,
  SLOT_TIME_OPTIONS,
  SLOT_VISA_TYPE_OPTIONS,
  type SlotAvailabilityFilter,
  type SlotTimeFilter,
} from '@/features/slots/constants/appointmentSlotsFilters';
import {
  resolveSlotsFiltersSheetMaxHeight,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';

import SlotsFilterIcon from '../../../../assets/slots/slots-filter-icon.svg';

type AppointmentSlotsFiltersModalProps = {
  visible: boolean;
  filters: AppointmentSlotsFilters;
  onClose: () => void;
  onApply: (filters: AppointmentSlotsFilters) => void;
};

type PickerField = 'destination' | 'embassyLocation' | null;

const SHEET_RADIUS = 28;
const HORIZONTAL_GUTTER = 20;

function FilterSectionTitle({
  title,
  fontSize,
  marginTop,
}: {
  title: string;
  fontSize: number;
  marginTop: number;
}) {
  return (
    <Text
      style={[
        styles.sectionTitle,
        { fontSize, marginTop, marginBottom: fontSize * 0.4 },
      ]}
    >
      {title}
    </Text>
  );
}

function OptionChip({
  label,
  selected,
  onPress,
  fontSize,
  radius,
  flex,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  fontSize: number;
  radius: number;
  flex?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          borderRadius: radius,
          paddingVertical: fontSize * 0.72,
          paddingHorizontal: fontSize * 0.9,
          flex,
        },
        selected ? styles.chipSelected : styles.chipDefault,
      ]}
    >
      <Text
        style={[
          styles.chipLabel,
          { fontSize },
          selected ? styles.chipLabelSelected : styles.chipLabelDefault,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function SelectField({
  label,
  value,
  onPress,
  fieldHeight,
  fontSize,
  radius,
}: {
  label: string;
  value: string | null;
  onPress: () => void;
  fieldHeight: number;
  fontSize: number;
  radius: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.selectField,
        {
          height: fieldHeight,
          borderRadius: radius,
          paddingHorizontal: fontSize * 1.1,
        },
      ]}
    >
      <Text
        style={[
          styles.selectValue,
          { fontSize },
          value ? styles.selectValueFilled : styles.selectValuePlaceholder,
        ]}
      >
        {value ?? 'Country'}
      </Text>
      <Ionicons name="chevron-down" size={fontSize * 1.1} color="#8c95ac" />
    </Pressable>
  );
}

export function AppointmentSlotsFiltersModal({
  visible,
  filters,
  onClose,
  onApply,
}: AppointmentSlotsFiltersModalProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const screen = Dimensions.get('screen');
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<AppointmentSlotsFilters>(filters);
  const [activePicker, setActivePicker] = useState<PickerField>(null);

  const overlayWidth = Math.max(winW, screen.width);
  const overlayHeight = Math.max(winH, screen.height);
  const sheetMaxHeight = resolveSlotsFiltersSheetMaxHeight(
    overlayHeight,
    insets.bottom,
  );
  const footerSafePadding = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? 12 : 8,
  );
  const needsBodyScroll = overlayHeight <= 667;

  const sectionFontSize = scaleSlotsSize(winW, 14);
  const chipFontSize = scaleSlotsSize(winW, 13);
  const chipRadius = scaleSlotsSize(winW, 10);
  const chipGap = scaleSlotsSize(winW, 8);
  const fieldHeight = scaleSlotsSize(winW, 44);
  const headerIconSize = scaleSlotsSize(winW, 18);
  const sectionSpacing = scaleSlotsSize(winW, 10);
  const footerButtonHeight = scaleSlotsSize(winW, 46);
  const pickerSheetHeight = Math.round(overlayHeight * 0.48);

  useEffect(() => {
    if (visible) {
      setDraft(filters);
      setActivePicker(null);
    }
  }, [visible, filters]);

  const handleReset = () => {
    setDraft(DEFAULT_APPOINTMENT_SLOTS_FILTERS);
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  const pickerOptions =
    activePicker === 'destination'
      ? SLOT_DESTINATION_OPTIONS.map((option) => ({
          value: option,
          label: option,
        }))
      : activePicker === 'embassyLocation'
        ? SLOT_EMBASSY_LOCATION_OPTIONS.map((option) => ({
            value: option,
            label: option,
          }))
        : [];

  const pickerTitle =
    activePicker === 'destination' ? 'Destination' : 'Embassy Location';

  const filterBody = (
    <>
      <FilterSectionTitle
        title="Type of Visa"
        fontSize={sectionFontSize}
        marginTop={0}
      />
      <View style={[styles.chipGrid, { gap: chipGap }]}>
        {SLOT_VISA_TYPE_OPTIONS.map((option) => (
          <View key={option.id} style={styles.chipGridItem}>
            <OptionChip
              label={option.label}
              selected={draft.visaType === option.id}
              onPress={() =>
                setDraft((current) => ({
                  ...current,
                  visaType: current.visaType === option.id ? null : option.id,
                }))
              }
              fontSize={chipFontSize}
              radius={chipRadius}
            />
          </View>
        ))}
      </View>

      <FilterSectionTitle
        title="Destination"
        fontSize={sectionFontSize}
        marginTop={sectionSpacing}
      />
      <SelectField
        label="Destination"
        value={draft.destination}
        onPress={() => setActivePicker('destination')}
        fieldHeight={fieldHeight}
        fontSize={chipFontSize}
        radius={chipRadius}
      />

      <FilterSectionTitle
        title="Embassy Location"
        fontSize={sectionFontSize}
        marginTop={sectionSpacing}
      />
      <SelectField
        label="Embassy Location"
        value={draft.embassyLocation}
        onPress={() => setActivePicker('embassyLocation')}
        fieldHeight={fieldHeight}
        fontSize={chipFontSize}
        radius={chipRadius}
      />

      <FilterSectionTitle
        title="Appointment availability"
        fontSize={sectionFontSize}
        marginTop={sectionSpacing}
      />
      <View style={[styles.chipRow, { gap: chipGap }]}>
        {SLOT_AVAILABILITY_OPTIONS.map((option) => (
          <OptionChip
            key={option.id}
            label={option.label}
            selected={draft.availability === option.id}
            onPress={() =>
              setDraft((current) => ({
                ...current,
                availability: option.id as SlotAvailabilityFilter,
              }))
            }
            fontSize={chipFontSize}
            radius={chipRadius}
            flex={1}
          />
        ))}
      </View>

      <FilterSectionTitle
        title="Time Slots"
        fontSize={sectionFontSize}
        marginTop={sectionSpacing}
      />
      <View style={[styles.chipRow, { gap: chipGap }]}>
        {SLOT_TIME_OPTIONS.map((option) => (
          <OptionChip
            key={option.id}
            label={option.label}
            selected={draft.timeSlot === option.id}
            onPress={() =>
              setDraft((current) => ({
                ...current,
                timeSlot: option.id as SlotTimeFilter,
              }))
            }
            fontSize={chipFontSize}
            radius={chipRadius}
            flex={1}
          />
        ))}
      </View>
    </>
  );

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
          accessibilityLabel="Close filters"
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
        />

        <Animated.View
          entering={SlideInDown.duration(280)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheetDock,
            {
              width: overlayWidth,
            },
          ]}
        >
          <View
            style={[
              styles.sheet,
              {
                maxHeight: sheetMaxHeight,
                borderTopLeftRadius: SHEET_RADIUS,
                borderTopRightRadius: SHEET_RADIUS,
                paddingBottom: footerSafePadding,
              },
            ]}
          >
            <View
              style={[styles.header, { paddingHorizontal: HORIZONTAL_GUTTER }]}
            >
              <View style={styles.headerTitleRow}>
                <SlotsFilterIcon
                  width={headerIconSize}
                  height={headerIconSize}
                />
                <Text
                  style={[
                    styles.headerTitle,
                    { fontSize: scaleSlotsSize(winW, 18) },
                  ]}
                >
                  Filters
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={onClose}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={18} color="#8c95ac" />
              </Pressable>
            </View>

            <View style={styles.headerDivider} />

            {needsBodyScroll ? (
              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[
                  styles.bodyContent,
                  {
                    paddingHorizontal: HORIZONTAL_GUTTER,
                    paddingTop: scaleSlotsSize(winW, 8),
                  },
                ]}
              >
                {filterBody}
              </ScrollView>
            ) : (
              <View
                style={[
                  styles.bodyContent,
                  {
                    paddingHorizontal: HORIZONTAL_GUTTER,
                    paddingTop: scaleSlotsSize(winW, 8),
                  },
                ]}
              >
                {filterBody}
              </View>
            )}

            <View
              style={[
                styles.footer,
                {
                  paddingHorizontal: HORIZONTAL_GUTTER,
                  paddingTop: scaleSlotsSize(winW, 12),
                  paddingBottom: scaleSlotsSize(winW, 4),
                  gap: chipGap,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reset filters"
                onPress={handleReset}
                style={[
                  styles.resetButton,
                  { borderRadius: chipRadius, minHeight: footerButtonHeight },
                ]}
              >
                <Text style={[styles.resetLabel, { fontSize: chipFontSize }]}>
                  Reset
                </Text>
              </Pressable>
              <View style={styles.applyButtonWrap}>
                <Button label="Apply Filter" onPress={handleApply} />
              </View>
            </View>
          </View>
        </Animated.View>

        {activePicker ? (
          <View
            style={[
              styles.pickerOverlay,
              { width: overlayWidth, minHeight: overlayHeight },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close picker"
              style={StyleSheet.absoluteFillObject}
              onPress={() => setActivePicker(null)}
            />
            <Animated.View
              entering={SlideInDown.duration(240)}
              exiting={SlideOutDown.duration(200)}
              style={[
                styles.pickerSheet,
                {
                  width: overlayWidth,
                  height: pickerSheetHeight,
                  paddingBottom: footerSafePadding,
                  borderTopLeftRadius: SHEET_RADIUS,
                  borderTopRightRadius: SHEET_RADIUS,
                },
              ]}
            >
              <View
                style={[
                  styles.pickerHeader,
                  { paddingHorizontal: HORIZONTAL_GUTTER },
                ]}
              >
                <Text
                  style={[
                    styles.pickerTitle,
                    { fontSize: scaleSlotsSize(winW, 17) },
                  ]}
                >
                  {pickerTitle}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setActivePicker(null)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={18} color="#8c95ac" />
                </Pressable>
              </View>
              <ScrollView
                bounces={false}
                contentContainerStyle={{
                  paddingHorizontal: HORIZONTAL_GUTTER,
                  paddingBottom: 16,
                }}
              >
                {pickerOptions.map((option) => {
                  const isSelected =
                    activePicker === 'destination'
                      ? draft.destination === option.value
                      : draft.embassyLocation === option.value;

                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => {
                        if (activePicker === 'destination') {
                          setDraft((current) => ({
                            ...current,
                            destination:
                              current.destination === option.value
                                ? null
                                : option.value,
                          }));
                        } else {
                          setDraft((current) => ({
                            ...current,
                            embassyLocation:
                              current.embassyLocation === option.value
                                ? null
                                : option.value,
                          }));
                        }
                        setActivePicker(null);
                      }}
                      style={[
                        styles.pickerOption,
                        {
                          borderRadius: chipRadius,
                          paddingVertical: scaleSlotsSize(winW, 12),
                          paddingHorizontal: scaleSlotsSize(winW, 14),
                        },
                        isSelected ? styles.pickerOptionSelected : null,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pickerOptionLabel,
                          { fontSize: chipFontSize },
                          isSelected ? styles.pickerOptionLabelSelected : null,
                        ]}
                      >
                        {option.label}
                      </Text>
                      {isSelected ? (
                        <Ionicons name="checkmark" size={18} color="#386EFF" />
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </Animated.View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheetDock: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
  },
  bodyContent: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
  },
  headerDivider: {
    height: 1,
    backgroundColor: '#D8DFEA',
    width: '100%',
  },
  sectionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chipGridItem: {
    width: '48.5%',
  },
  chipRow: {
    flexDirection: 'row',
  },
  chip: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipDefault: {
    borderColor: '#E8ECF5',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#EEF2FF',
  },
  chipLabel: {
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    textAlign: 'center',
  },
  chipLabelDefault: {
    color: '#1a1a2e',
  },
  chipLabelSelected: {
    color: '#386EFF',
  },
  selectField: {
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectValue: {
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
  },
  selectValuePlaceholder: {
    color: '#A0A8BC',
  },
  selectValueFilled: {
    color: '#1a1a2e',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E8ECF5',
  },
  resetButton: {
    flex: 0.34,
    backgroundColor: '#E4E4E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#09090B',
  },
  applyButtonWrap: {
    flex: 0.66,
  },
  pickerOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  pickerSheet: {
    backgroundColor: '#FFFFFF',
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 12,
  },
  pickerTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E8ECF5',
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  pickerOptionSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#EEF2FF',
  },
  pickerOptionLabel: {
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pickerOptionLabelSelected: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
  },
});
