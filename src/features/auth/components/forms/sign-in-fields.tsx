import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import {
  signInSchema,
  type SignInValues,
} from '@/features/auth/schemas/sign-in.schema';
import { zodResolver } from '@/lib/form';

export type SignInFieldsProps = {
  onSubmitted: (values: SignInValues) => void;
  onForgotPassword: () => void;
  submitting?: boolean;
  defaultEmail?: string;
};

export function SignInFields({
  onSubmitted,
  onForgotPassword,
  submitting = false,
  defaultEmail = '',
}: SignInFieldsProps) {
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: defaultEmail, password: '' },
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
            placeholder="you@example.com"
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

      <Controller
        control={form.control}
        name="password"
        render={({ field, fieldState }) => (
          <View>
            <PasswordInput
              label="Password"
              returnKeyType="done"
              placeholder="Enter your password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              errorMessage={fieldState.error?.message}
            />
            <Pressable
              accessibilityRole="button"
              onPress={onForgotPassword}
              hitSlop={10}
              className="mt-2 self-end"
            >
              <Text className="text-sm font-semibold text-brand-500">
                Forgot Password?
              </Text>
            </Pressable>
          </View>
        )}
      />

      <View className="mt-4">
        <Button
          label="Sign In"
          variant="primary"
          loading={submitting}
          disabled={submitting}
          onPress={submit}
        />
      </View>
    </View>
  );
}
