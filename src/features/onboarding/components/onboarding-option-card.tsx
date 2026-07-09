import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/cn';

export type OnboardingOptionCardLayout = 'row' | 'stacked';

export type OnboardingOptionCardProps = {
  title: string;
  subtitle?: string;
  selected?: boolean;
  compact?: boolean;
  layout?: OnboardingOptionCardLayout;
  showSelectionIndicator?: boolean;
  onPress: () => void;
  illustration: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
};

export function OnboardingOptionCard({
  title,
  subtitle,
  selected = false,
  compact = false,
  layout = 'row',
  showSelectionIndicator = true,
  onPress,
  illustration,
  className,
  style,
}: OnboardingOptionCardProps) {
  if (layout === 'stacked') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onPress}
        style={style}
        className={cn(
          'min-h-[148px] items-start justify-start rounded-2xl border px-4 py-4 active:opacity-95',
          selected
            ? 'border-[#386EFF] bg-[#386EFF]'
            : 'border-[#e8ecf5] bg-white',
          className,
        )}
      >
        <View
          className={cn(
            'mb-4 h-14 w-14 items-center justify-center rounded-2xl border bg-white',
            selected ? 'border-white/40' : 'border-[#e8ecf5]',
          )}
        >
          {illustration}
        </View>
        <Text
          className={cn(
            'text-[15px] font-semibold',
            selected ? 'text-white' : 'text-ink',
          )}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            className={cn(
              'mt-1 text-[12px] leading-4',
              selected ? 'text-white/85' : 'text-[#8c95ac]',
            )}
          >
            {subtitle}
          </Text>
        ) : null}
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={style}
      className={cn(
        'flex-row items-center gap-3 rounded-2xl border active:bg-[#f8faff]',
        compact
          ? 'min-h-[52px] px-3.5 py-3'
          : 'min-h-[78px] bg-white px-3 py-4',
        selected ? 'border-brand-500 bg-[#eef3ff]' : 'border-[#d7def4]',
        className,
      )}
    >
      <View
        className={cn(
          'items-center justify-center overflow-hidden rounded-xl',
          compact ? 'h-8 w-8' : 'h-12 w-12',
        )}
      >
        {illustration}
      </View>
      <View className={cn('flex-1', compact ? 'py-0.5' : 'py-1')}>
        <Text
          className={cn(
            'font-semibold text-ink',
            compact ? 'text-[13px]' : 'text-[15px]',
          )}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-1 text-[12px] leading-4 text-ink-muted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {showSelectionIndicator ? (
        <View
          className={cn(
            'h-5 w-5 items-center justify-center rounded-full border-2',
            selected
              ? 'border-brand-500 bg-brand-500'
              : 'border-[#c9d3f0] bg-white',
          )}
        >
          {selected ? (
            <View className="h-2.5 w-2.5 rounded-full bg-white" />
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
