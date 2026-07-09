import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import {
  signUpSchema,
  type SignUpValues,
} from '@/features/auth/schemas/sign-up.schema';
import { cn } from '@/lib/cn';
import { zodResolver } from '@/lib/form';

export type CreateAccountFieldsProps = {
  onSubmitted: (values: SignUpValues) => void;
  className?: string;
  submitting?: boolean;
};

export function CreateAccountFields({
  onSubmitted,
  className,
  submitting = false,
}: CreateAccountFieldsProps) {
  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const submit = form.handleSubmit(onSubmitted);

  return (
    <View className={cn('gap-4', className)}>
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label="Name"
            placeholder="Your full name"
            autoCapitalize="words"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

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
          <PasswordInput
            label="Password"
            placeholder="At least 8 characters"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={form.control}
        name="confirmPassword"
        render={({ field, fieldState }) => (
          <PasswordInput
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <View className="mt-4">
        <Button
          label="Create Account"
          variant="primary"
          loading={submitting}
          disabled={submitting}
          onPress={submit}
        />
      </View>
    </View>
  );
}
