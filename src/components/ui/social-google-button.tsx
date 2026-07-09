import {
  ActivityIndicator,
  Image,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { cn } from '@/lib/cn';

/** Official multicolor “G” (Google branding asset, 48dp source scaled in UI). */
const GOOGLE_G_LOGO = require('../../../assets/social/googleg_standard_color_48dp.png');

export type SocialGoogleButtonProps = PressableProps & {
  label?: string;
  loading?: boolean;
};

/**
 * Light-theme “Sign in with Google” style: white field, neutral border, official G mark.
 * @see https://developers.google.com/identity/branding-guidelines
 */
export function SocialGoogleButton({
  label = 'Continue with Google',
  className,
  disabled,
  loading = false,
  ...props
}: SocialGoogleButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={cn(
        'w-full min-h-[52px] flex-row items-center justify-center gap-3 rounded-btn border border-[#dadce0] bg-white px-4 py-3.5 active:bg-[#f8f9fa]',
        isDisabled && 'opacity-50',
        className,
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#1f1f1f" />
      ) : (
        <View className="h-7 w-7 shrink-0 items-center justify-center">
          <Image
            source={GOOGLE_G_LOGO}
            style={{ width: 24, height: 24 }}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        </View>
      )}
      <Text
        className="text-[15px] font-medium text-[#1f1f1f]"
        style={styles.label}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: {
    color: '#1f1f1f',
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
  },
});
