import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { OtpInput } from '@/components/ui/otp-input';
import { toast } from '@/components/ui/toast';
import { useOtpCountdown } from '@/features/auth/hooks/useOtpCountdown';
import { otpSchema, type OtpValues } from '@/features/auth/schemas/otp.schema';
import { cn } from '@/lib/cn';
import { zodResolver } from '@/lib/form';

export type OtpFieldsProps = {
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  isVerifying?: boolean;
  isResending?: boolean;
};

export function OtpFields({
  onVerify,
  onResend,
  isVerifying = false,
  isResending = false,
}: OtpFieldsProps) {
  const { label, canResend, restart } = useOtpCountdown(59);

  const form = useForm<OtpValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: '' },
  });

  const submit = form.handleSubmit(async ({ code }) => {
    try {
      await onVerify(code);
    } catch {
      /* toast handled by mutation */
    }
  });

  const busy = isVerifying || isResending;

  return (
    <View>
      <Controller
        control={form.control}
        name="code"
        render={({ field, fieldState }) => (
          <OtpInput
            value={field.value}
            onChange={field.onChange}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <View className="mt-4 flex-row items-center justify-between">
        <Text className="text-sm text-ink-muted">
          Remaining{' '}
          <Text className="font-semibold text-brand-500">{label}</Text>
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={!canResend || busy}
          onPress={async () => {
            try {
              await onResend();
              restart();
              form.setValue('code', '');
              toast.success('Verification code sent');
            } catch {
              /* toast handled by mutation */
            }
          }}
          hitSlop={8}
        >
          <Text
            className={cn(
              'text-sm font-semibold text-brand-500',
              (!canResend || busy) && 'opacity-45',
            )}
          >
            Resend
          </Text>
        </Pressable>
      </View>

      <View className="mt-8">
        <Button
          label="Verify OTP"
          variant="primary"
          loading={isVerifying}
          disabled={busy}
          onPress={submit}
        />
      </View>
    </View>
  );
}
