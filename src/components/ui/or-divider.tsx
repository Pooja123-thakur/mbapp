import { Text, View } from 'react-native';

import { cn } from '@/lib/cn';

export type OrDividerProps = {
  className?: string;
};

export function OrDivider({ className }: OrDividerProps) {
  return (
    <View className={cn('my-6 flex-row items-center', className)}>
      <View className="h-px flex-1 bg-zinc-200" />
      <Text className="px-3 text-sm font-medium text-ink-muted">or</Text>
      <View className="h-px flex-1 bg-zinc-200" />
    </View>
  );
}
