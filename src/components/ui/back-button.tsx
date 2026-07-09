import { Ionicons } from '@expo/vector-icons';
import { Pressable, type PressableProps } from 'react-native';

import { cn } from '@/lib/cn';

export type BackButtonProps = PressableProps & {
  className?: string;
};

export function BackButton({ className, ...props }: BackButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={12}
      className={cn(
        'mb-4 h-10 w-10 items-center justify-center rounded-full bg-zinc-100',
        className,
      )}
      {...props}
    >
      <Ionicons name="chevron-back" size={22} color="#09090B" />
    </Pressable>
  );
}
