import { Text, View, type ViewProps } from 'react-native';

import { cn } from '@/lib/cn';

export type EmptyStateProps = ViewProps & {
  title: string;
  description?: string;
};

export function EmptyState({
  title,
  description,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <View
      className={cn('items-center justify-center gap-2 px-6 py-10', className)}
      {...props}
    >
      <Text className="text-center text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </Text>
      {description ? (
        <Text className="text-center text-sm text-zinc-600 dark:text-zinc-300">
          {description}
        </Text>
      ) : null}
    </View>
  );
}
