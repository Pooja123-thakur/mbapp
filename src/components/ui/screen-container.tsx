import { type ReactNode } from 'react';
import { Keyboard, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/lib/cn';

export type ScreenContainerProps = {
  children: ReactNode;
  className?: string;
  dismissKeyboard?: boolean;
};

export function ScreenContainer({
  children,
  className,
  dismissKeyboard = false,
}: ScreenContainerProps) {
  const content = <View className={cn('flex-1', className)}>{children}</View>;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {dismissKeyboard ? (
        <TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
          {content}
        </TouchableWithoutFeedback>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
