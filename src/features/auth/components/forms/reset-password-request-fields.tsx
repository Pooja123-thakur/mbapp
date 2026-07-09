import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  resetPasswordRequestSchema,
  type ResetPasswordRequestValues,
} from '@/features/auth/schemas/reset-password-request.schema';
import { zodResolver } from '@/lib/form';

export type ResetPasswordRequestFieldsProps = {
  onSubmitted: (values: ResetPasswordRequestValues) => void;
  onSignIn: () => void;
  submitting?: boolean;
};

export function ResetPasswordRequestFields({
  onSubmitted,
  onSignIn,
  submitting = false,
}: ResetPasswordRequestFieldsProps) {
  const form = useForm<ResetPasswordRequestValues>({
    resolver: zodResolver(resetPasswordRequestSchema),
    defaultValues: { email: '' },
  });

  const submit = form.handleSubmit(onSubmitted);

  return (
    <View className="gap-4">
      <Controller
        control={form.control}
        name="email"
        render={({ field, fieldState }) => (
          <Input
            label="Email"
            leadingIcon={
              <MaterialCommunityIcons
                name="lock-outline"
                size={18}
                color="#71717A"
              />
            }
            placeholder="Enter here your registered email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <View className="mt-6">
        <Button
          label="Reset Password"
          variant="primary"
          loading={submitting}
          disabled={submitting}
          onPress={submit}
        />
      </View>

      <View className="mt-5 flex-row items-center justify-center">
        <Text className="text-[15px] leading-6 text-ink-muted">
          Already have an account?{' '}
        </Text>
        <Pressable accessibilityRole="button" onPress={onSignIn} hitSlop={10}>
          <Text className="text-[15px] font-semibold leading-6 text-brand-500">
            Sign in
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
