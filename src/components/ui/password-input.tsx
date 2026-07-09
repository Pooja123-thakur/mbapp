import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Lock } from 'lucide-react-native';
import { forwardRef, useRef, useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

import { useAuthModalFieldFocus } from '@/features/auth/components/modals/auth-modal-keyboard-scroll';
import { cn } from '@/lib/cn';
import { formErrorForeground, inkDescription } from '@/theme/colors';

export type PasswordInputProps = Omit<TextInputProps, 'secureTextEntry'> & {
  className?: string;
  label?: string;
  errorMessage?: string;
};

export const PasswordInput = forwardRef<TextInput, PasswordInputProps>(
  function PasswordInput(
    { className, label, errorMessage, style, onFocus, onBlur, ...props },
    ref,
  ) {
    const [hidden, setHidden] = useState(true);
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
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 14,
              top: 0,
              bottom: 0,
              justifyContent: 'center',
              zIndex: 1,
            }}
          >
            <Lock size={15} color={inkDescription} strokeWidth={2} />
          </View>
          <TextInput
            ref={setRefs}
            secureTextEntry={hidden}
            placeholderTextColor={inkDescription}
            onFocus={(event) => {
              setIsFocused(true);
              handleFocus(event);
            }}
            onBlur={handleBlur}
            className={cn(
              'min-h-[48px] rounded-field py-3 pl-10 pr-12 text-base text-ink',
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((v) => !v)}
            className="absolute bottom-0 right-2 top-0 justify-center px-2"
          >
            <MaterialCommunityIcons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="#71717A"
            />
          </Pressable>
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
  },
);
