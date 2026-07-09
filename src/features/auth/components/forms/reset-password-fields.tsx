import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/password-input';
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/features/auth/schemas/reset-password.schema';
import { zodResolver } from '@/lib/form';

const PASSWORD_PLACEHOLDER = 'Enter your password here';

export type ResetPasswordFieldsProps = {
  onSubmitted: (values: ResetPasswordValues) => void;
  submitting?: boolean;
};

export function ResetPasswordFields({
  onSubmitted,
  submitting = false,
}: ResetPasswordFieldsProps) {
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const submit = form.handleSubmit(onSubmitted);

  return (
    <View className="gap-4">
      <View>
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <PasswordInput
              label="Password"
              placeholder={PASSWORD_PLACEHOLDER}
              returnKeyType="next"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              errorMessage={fieldState.error?.message}
            />
          )}
        />
        <Text className="mt-1 text-sm text-ink-description">
          Must be atleast 8 characters
        </Text>
      </View>

      <View>
        <Controller
          control={form.control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <PasswordInput
              label="Confirm Password"
              placeholder={PASSWORD_PLACEHOLDER}
              returnKeyType="done"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              errorMessage={fieldState.error?.message}
            />
          )}
        />
        <Text className="mt-1 text-sm text-ink-description">
          Both Password should match
        </Text>
      </View>

      <View className="mt-6">
        <Button
          label="Reset Password"
          variant="primary"
          loading={submitting}
          disabled={submitting}
          onPress={submit}
        />
      </View>
    </View>
  );
}
