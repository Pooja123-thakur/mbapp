import {
  type Control,
  Controller,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { Text, View } from 'react-native';

import { Input } from '@/components/ui/input';

type FormFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  secureTextEntry?: boolean;
};

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  secureTextEntry,
}: FormFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => (
        <View className="mb-3">
          <Text className="mb-1 text-sm text-zinc-600 dark:text-zinc-300">
            {label}
          </Text>
          <Input
            value={(value as string) ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            secureTextEntry={secureTextEntry}
          />
          {error?.message ? (
            <Text className="mt-1 text-sm text-red-600">{error.message}</Text>
          ) : null}
        </View>
      )}
    />
  );
}
