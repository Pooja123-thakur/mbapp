import { useMemo, useRef } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useAuthModalFieldFocus } from '@/features/auth/components/modals/auth-modal-keyboard-scroll';
import { cn } from '@/lib/cn';

export type OtpInputProps = {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  className?: string;
  errorMessage?: string;
};

export function OtpInput({
  value,
  onChange,
  length = 6,
  className,
  errorMessage,
}: OtpInputProps) {
  const hiddenRef = useRef<TextInput>(null);
  const handleFocus = useAuthModalFieldFocus(hiddenRef);
  const code = useMemo(
    () => value.replace(/\D/g, '').slice(0, length),
    [length, value],
  );
  const cells = useMemo(
    () => Array.from({ length }, (_, i) => code[i] ?? ''),
    [code, length],
  );

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Enter one time code"
        className={cn('relative', className)}
        onPress={() => hiddenRef.current?.focus()}
      >
        <View className="flex-row justify-between gap-2">
          {cells.map((char, index) => {
            const isActive =
              !errorMessage && code.length < length && index === code.length;
            return (
              <View
                key={index}
                className={cn(
                  'h-12 w-12 items-center justify-center rounded-otp border bg-white',
                  errorMessage
                    ? 'border-red-500'
                    : isActive
                      ? 'border-brand-500'
                      : 'border-zinc-200',
                )}
              >
                <Text className="text-lg font-semibold text-ink">{char}</Text>
              </View>
            );
          })}
        </View>

        <TextInput
          ref={hiddenRef}
          value={code}
          onFocus={handleFocus}
          onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          importantForAutofill="yes"
          caretHidden
          className="absolute inset-0 opacity-0"
        />
      </Pressable>
      {errorMessage ? (
        <Text className="mt-2 text-sm text-red-600">{errorMessage}</Text>
      ) : null}
    </View>
  );
}
