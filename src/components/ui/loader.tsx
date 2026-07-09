import { ActivityIndicator, View } from 'react-native';

import { cn } from '@/lib/cn';

type Props = {
  className?: string;
};

export function Loader({ className }: Props) {
  return (
    <View
      className={cn('items-center justify-center p-6', className)}
      accessibilityLabel="Loading"
    >
      <ActivityIndicator />
    </View>
  );
}
