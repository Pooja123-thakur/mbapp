import { forwardRef, type ReactNode, useRef, useState } from 'react';
import { Text, TextInput, type TextInputProps, View } from 'react-native';

import { useAuthModalFieldFocus } from '@/features/auth/components/modals/auth-modal-keyboard-scroll';
import { cn } from '@/lib/cn';
import { formErrorForeground, inkDescription } from '@/theme/colors';

export type InputProps = TextInputProps & {
  className?: string;
  label?: string;
  /** Renders inside the field on the left (e.g. lock icon). Adds left padding to the text input. */
  leadingIcon?: ReactNode;
  endAdornment?: ReactNode;
  errorMessage?: string;
};

export const Input = forwardRef<TextInput, InputProps>(function Input(
  {
    className,
    label,
    leadingIcon,
    endAdornment,
    errorMessage,
    style,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const [isFocused, setIsFocused] = useState(false);
  const innerRef = useRef<TextInput>(null);
  const setRefs = (node: TextInput | null) => {
    innerRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };
  const handleFocus = useAuthModalFieldFocus(innerRef, onFocus);
  const handleBlur: NonNullable<TextInputProps['onBlur']> = (event) => {
    setIsFocused(false);
    onBlur?.(event);
  };
  const hasText =
    typeof props.value === 'string' && props.value.trim().length > 0;
  const isActive = isFocused || hasText;

  return (
    <View>
      {label ? (
        <Text className="mb-2 text-sm font-medium text-ink">{label}</Text>
      ) : null}
      <View className="relative">
        {leadingIcon ? (
          <View className="pointer-events-none absolute bottom-0 left-3 top-0 z-[1] justify-center">
            {leadingIcon}
          </View>
        ) : null}
        <TextInput
          ref={setRefs}
          placeholderTextColor={inkDescription}
          onFocus={(event) => {
            setIsFocused(true);
            handleFocus(event);
          }}
          onBlur={handleBlur}
          className={cn(
            'min-h-[48px] rounded-field py-3 text-base text-ink',
            leadingIcon ? 'pl-10 pr-4' : 'px-4',
            endAdornment ? 'pr-12' : null,
            className,
          )}
          style={[
            {
              borderWidth: errorMessage ? 2 : 1,
              borderColor: errorMessage
                ? formErrorForeground
                : isActive
                  ? '#bcc4d6'
                  : '#d7deea',
              backgroundColor: '#ffffff',
            },
            style,
          ]}
          {...props}
        />
        {endAdornment ? (
          <View className="absolute bottom-0 right-3 top-0 justify-center">
            {endAdornment}
          </View>
        ) : null}
      </View>
      {errorMessage ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className="mt-1 text-sm font-medium"
          style={{ color: formErrorForeground }}
        >
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
});
