import { Text, View, type ViewProps } from 'react-native';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export type ErrorStateProps = ViewProps & {
  title: string;
  description?: string;
  onRetry?: () => void;
};

export function ErrorState({
  title,
  description,
  onRetry,
  className,
  ...props
}: ErrorStateProps) {
  return (
    <View
      className={cn('items-center justify-center gap-3 px-6 py-10', className)}
      {...props}
    >
      <Text className="text-center text-lg font-semibold text-red-600">
        {title}
      </Text>
      {description ? (
        <Text className="text-center text-sm text-zinc-600 dark:text-zinc-300">
          {description}
        </Text>
      ) : null}
      {onRetry ? (
        <Button
          label="Retry"
          variant="secondary"
          onPress={onRetry}
          className="w-full max-w-xs"
        />
      ) : null}
    </View>
  );
}
