import { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type ViewProps,
} from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/lib/cn';

const DEFAULT_SAFE_EDGES: Edge[] = ['top', 'right', 'bottom', 'left'];

export type ScreenProps = ViewProps & {
  children: ReactNode;
  scroll?: boolean;
  safeArea?: boolean;
  /** Safe-area edges (notch, home indicator, rounded corners). Tab screens often omit `bottom` when the tab bar handles it. */
  safeAreaEdges?: Edge[];
  className?: string;
  contentClassName?: string;
};

export function Screen({
  children,
  scroll = false,
  safeArea = true,
  safeAreaEdges = DEFAULT_SAFE_EDGES,
  className,
  contentClassName,
  ...props
}: ScreenProps) {
  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View className={cn('flex-1 p-4', contentClassName)}>{children}</View>
    </ScrollView>
  ) : (
    <View className={cn('flex-1 p-4', contentClassName)}>{children}</View>
  );

  const wrapped = (
    <KeyboardAvoidingView
      className={cn('flex-1 bg-white dark:bg-zinc-950', className)}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      {...props}
    >
      {body}
    </KeyboardAvoidingView>
  );

  if (!safeArea) {
    return wrapped;
  }

  return (
    <SafeAreaView
      className="flex-1 bg-white dark:bg-zinc-950"
      edges={safeAreaEdges}
    >
      {wrapped}
    </SafeAreaView>
  );
}
