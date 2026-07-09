import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

import { PHONE_CODE_OPTIONS } from '@/features/application/constants/application-form-options';

type ApplicationSectionCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function ApplicationSectionCard({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  children,
}: ApplicationSectionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

type ApplicationFieldProps = {
  label: string;
  required?: boolean;
  children: ReactNode;
  helper?: string;
};

export function ApplicationField({
  label,
  required,
  children,
  helper,
}: ApplicationFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      {children}
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

export function ApplicationSelectField({
  placeholder,
  options = [],
  value,
  onChange,
  onPress,
}: {
  placeholder: string;
  options?: readonly string[];
  value?: string;
  onChange?: (value: string) => void;
  onPress?: () => void;
}) {
  const [internalValue, setInternalValue] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const selectedValue = value ?? internalValue;
  const hasValue = selectedValue.length > 0;

  const handleSelect = (next: string) => {
    onChange?.(next);
    if (value === undefined) {
      setInternalValue(next);
    }
    setPickerVisible(false);
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }

    if (options.length > 0) {
      setPickerVisible(true);
    }
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={handlePress}
        style={styles.input}
      >
        <Text style={[styles.inputText, !hasValue && styles.placeholder]}>
          {hasValue ? selectedValue : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color="#8c95ac" />
      </Pressable>

      <Modal
        transparent
        visible={pickerVisible}
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <Pressable
          style={styles.pickerOverlay}
          onPress={() => setPickerVisible(false)}
        >
          <Pressable style={styles.pickerCard} onPress={() => undefined}>
            <Text style={styles.pickerTitle}>{placeholder}</Text>
            <ScrollView bounces={false} style={styles.pickerList}>
              {options.map((option) => (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  onPress={() => handleSelect(option)}
                  style={styles.pickerRow}
                >
                  <Text style={styles.pickerRowText}>{option}</Text>
                  {selectedValue === option ? (
                    <Ionicons name="checkmark" size={18} color="#386EFF" />
                  ) : null}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

export function ApplicationTextField({
  placeholder,
  multiline,
  value,
  onChangeText,
  keyboardType,
}: {
  placeholder: string;
  multiline?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  keyboardType?: TextInputProps['keyboardType'];
}) {
  const [internalValue, setInternalValue] = useState('');
  const currentValue = value ?? internalValue;

  const handleChange = (text: string) => {
    onChangeText?.(text);
    if (value === undefined) {
      setInternalValue(text);
    }
  };

  return (
    <TextInput
      keyboardType={keyboardType}
      multiline={multiline}
      placeholder={placeholder}
      placeholderTextColor="#a0a8b8"
      style={[styles.textInput, multiline && styles.inputMultiline]}
      textAlignVertical={multiline ? 'top' : 'center'}
      value={currentValue}
      onChangeText={handleChange}
    />
  );
}

export function ApplicationYesNoToggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggleTrack}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onChange(true)}
        style={[styles.toggleButton, value && styles.toggleButtonActive]}
      >
        <Text style={[styles.toggleText, value && styles.toggleTextActive]}>
          Yes
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => onChange(false)}
        style={[styles.toggleButton, !value && styles.toggleButtonActive]}
      >
        <Text style={[styles.toggleText, !value && styles.toggleTextActive]}>
          No
        </Text>
      </Pressable>
    </View>
  );
}

export function ApplicationSegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segmentedTrack}>
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(option.value)}
            style={[
              styles.segmentedButton,
              isActive && styles.segmentedButtonActive,
            ]}
          >
            <Text
              style={[
                styles.segmentedText,
                isActive && styles.segmentedTextActive,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ApplicationChipGroup({
  options,
  selected,
  onToggle,
}: {
  options: readonly string[];
  selected: string[];
  onToggle: (option: string) => void;
}) {
  return (
    <View style={styles.chipWrap}>
      {options.map((option) => {
        const isActive = selected.includes(option);

        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onToggle(option)}
            style={[styles.chip, isActive && styles.chipActive]}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ApplicationPhoneField({
  codePlaceholder = '+33',
  numberPlaceholder = 'e.g. 612345678',
  phoneCode,
  phoneNumber,
  onChangePhoneCode,
  onChangePhoneNumber,
}: {
  codePlaceholder?: string;
  numberPlaceholder?: string;
  phoneCode?: string;
  phoneNumber?: string;
  onChangePhoneCode?: (value: string) => void;
  onChangePhoneNumber?: (value: string) => void;
}) {
  return (
    <View style={styles.phoneRow}>
      <View style={styles.phoneCode}>
        <ApplicationSelectField
          options={PHONE_CODE_OPTIONS}
          placeholder={codePlaceholder}
          value={phoneCode}
          onChange={onChangePhoneCode}
        />
      </View>
      <View style={styles.phoneNumber}>
        <ApplicationTextField
          keyboardType="phone-pad"
          placeholder={numberPlaceholder}
          value={phoneNumber}
          onChangeText={onChangePhoneNumber}
        />
      </View>
    </View>
  );
}

export function ApplicationPreviewCard({
  icon,
  iconBg,
  iconColor,
  title,
  lines,
  onPressEdit,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  lines: readonly string[];
  onPressEdit?: () => void;
}) {
  return (
    <View style={styles.previewCard}>
      <View style={styles.previewLeft}>
        <View style={[styles.previewIcon, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <View style={styles.previewCopy}>
          <Text style={styles.previewTitle}>{title}</Text>
          {lines.map((line) => (
            <Text key={line} style={styles.previewLine}>
              {line}
            </Text>
          ))}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onPressEdit}
        style={styles.editButton}
      >
        <Ionicons name="create-outline" size={14} color="#386EFF" />
        <Text style={styles.editButtonText}>Edit</Text>
      </Pressable>
    </View>
  );
}

export function ApplicationOptionTile({
  icon,
  label,
  selected,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.optionTile, selected && styles.optionTileActive]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={selected ? '#386EFF' : '#8c95ac'}
      />
      <Text
        style={[
          styles.optionTileLabel,
          selected && styles.optionTileLabelActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f8',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  body: {
    padding: 14,
    gap: 14,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  required: {
    color: '#E74C3C',
  },
  helper: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d7deea',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputMultiline: {
    minHeight: 88,
    alignItems: 'flex-start',
    paddingTop: 12,
  },
  placeholder: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#a0a8b8',
    flex: 1,
  },
  inputText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#1a1a2e',
    flex: 1,
  },
  textInput: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d7deea',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  pickerCard: {
    maxHeight: '70%',
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingVertical: 16,
  },
  pickerTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  pickerList: {
    paddingHorizontal: 8,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 10,
  },
  pickerRowText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#1a1a2e',
    flex: 1,
  },
  toggleTrack: {
    flexDirection: 'row',
    borderRadius: 12,
    backgroundColor: '#f0f3f8',
    padding: 4,
    gap: 4,
  },
  toggleButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  toggleText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  toggleTextActive: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 12,
    backgroundColor: '#f0f3f8',
    padding: 4,
    gap: 4,
  },
  segmentedButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  segmentedText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  segmentedTextActive: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#d7deea',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: {
    borderColor: '#386EFF',
    backgroundColor: '#EEF3FF',
  },
  chipText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  chipTextActive: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 10,
  },
  phoneCode: {
    width: 96,
  },
  phoneNumber: {
    flex: 1,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 12,
  },
  previewLeft: {
    flexDirection: 'row',
    gap: 10,
    flex: 1,
  },
  previewIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCopy: {
    flex: 1,
    gap: 4,
  },
  previewTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  previewLine: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 2,
  },
  editButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  optionTile: {
    flex: 1,
    minHeight: 88,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
  },
  optionTileActive: {
    borderColor: '#386EFF',
    backgroundColor: '#EEF3FF',
  },
  optionTileLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#5c6478',
    textAlign: 'center',
  },
  optionTileLabelActive: {
    color: '#386EFF',
    fontFamily: 'Inter_600SemiBold',
  },
});
