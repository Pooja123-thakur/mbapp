import { type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/lib/cn';

export type AuthHeaderProps = {
  title: string;
  subtitle?: string | ReactNode;
  className?: string;
};

export function AuthHeader({ title, subtitle, className }: AuthHeaderProps) {
  return (
    <View className={cn('mb-6', className)}>
      <Text className="text-display font-semibold text-ink">{title}</Text>
      {subtitle != null && subtitle !== '' ? (
        typeof subtitle === 'string' ? (
          <Text className="mt-2 text-lg font-normal leading-7 text-ink-description">
            {subtitle}
          </Text>
        ) : (
          <View className="mt-2">{subtitle}</View>
        )
      ) : null}
    </View>
  );
}
