import { Ionicons } from '@expo/vector-icons';
import { type ElementRef, forwardRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  Text,
  View,
} from 'react-native';

import { cn } from '@/lib/cn';

const LABEL_FONT = {
  fontFamily: 'Inter_600SemiBold',
  fontWeight: 'normal' as const,
};

const VARIANT_STYLES = {
  primary: {
    container: { backgroundColor: '#386EFF' },
    label: { color: '#FFFFFF', ...LABEL_FONT },
    icon: '#FFFFFF',
  },
  secondary: {
    container: { backgroundColor: '#E4E4E7' },
    label: { color: '#09090B', ...LABEL_FONT },
    icon: '#09090B',
  },
  outline: {
    container: {
      backgroundColor: '#FFFFFF',
      borderColor: '#6A92FF',
      borderWidth: 2,
    },
    label: { color: '#6A92FF', ...LABEL_FONT },
    icon: '#6A92FF',
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    label: { color: '#386EFF', ...LABEL_FONT },
    icon: '#386EFF',
  },
} as const;

export type ButtonProps = PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'md' | 'lg';
  className?: string;
  textClassName?: string;
  loading?: boolean;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  rightIconColor?: string;
};

export const Button = forwardRef<ElementRef<typeof Pressable>, ButtonProps>(
  function Button(
    {
      label,
      variant = 'primary',
      size = 'lg',
      className,
      textClassName,
      loading,
      rightIcon,
      rightIconColor,
      disabled,
      style,
      ...props
    },
    ref,
  ) {
    const isDisabled = disabled || loading;
    const variantStyle = VARIANT_STYLES[variant];

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        disabled={isDisabled}
        className={cn(
          'w-full flex-row items-center justify-center rounded-btn',
          size === 'lg' && 'min-h-[52px] px-4 py-3.5',
          size === 'md' && 'min-h-[44px] px-4 py-2.5',
          variant === 'primary' && 'bg-brand-500 active:bg-brand-600',
          variant === 'primary' && isDisabled && 'opacity-60',
          variant === 'secondary' && 'bg-zinc-200 active:bg-zinc-300',
          variant === 'outline' &&
            'border-2 border-brand-400 bg-white active:bg-brand-50',
          variant === 'outline' && isDisabled && 'opacity-60',
          variant === 'ghost' && 'bg-transparent',
          className,
        )}
        style={[variantStyle.container, style]}
        {...props}
      >
        {loading ? (
          <ActivityIndicator color={variantStyle.icon} />
        ) : (
          <View className="flex-row items-center justify-center gap-2">
            <Text
              className={cn(
                'text-center text-base font-semibold',
                variant === 'primary' && 'text-white',
                variant === 'secondary' && 'text-ink',
                variant === 'outline' && 'text-brand-400',
                variant === 'ghost' && 'text-brand-500',
                textClassName,
              )}
              style={variantStyle.label}
            >
              {label}
            </Text>
            {rightIcon ? (
              <Ionicons
                name={rightIcon}
                size={18}
                color={rightIconColor ?? variantStyle.icon}
              />
            ) : null}
          </View>
        )}
      </Pressable>
    );
  },
);
