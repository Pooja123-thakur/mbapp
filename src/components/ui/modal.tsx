import { type ReactNode } from 'react';
import {
  Modal as RNModal,
  type ModalProps as RNModalProps,
  Pressable,
  Text,
  View,
} from 'react-native';

import { cn } from '@/lib/cn';

export type AppModalProps = RNModalProps & {
  title?: string;
  footer?: ReactNode;
  contentClassName?: string;
};

export function AppModal({
  title,
  children,
  footer,
  contentClassName,
  ...props
}: AppModalProps) {
  return (
    <RNModal animationType="fade" transparent {...props}>
      <View className="flex-1 items-center justify-center bg-black/40 px-4">
        <View
          className={cn(
            'w-full max-w-md rounded-2xl bg-white p-4 dark:bg-zinc-900',
            contentClassName,
          )}
        >
          {title ? (
            <Text className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {title}
            </Text>
          ) : null}
          {children}
          {footer ? <View className="mt-4">{footer}</View> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close modal"
            onPress={props.onRequestClose}
            className="absolute right-3 top-3 rounded-full bg-zinc-100 px-2 py-1 dark:bg-zinc-800"
          >
            <Text className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
              ✕
            </Text>
          </Pressable>
        </View>
      </View>
    </RNModal>
  );
}
