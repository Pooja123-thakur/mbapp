import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { type ReactNode } from 'react';
import {
  Image,
  type ImageSourcePropType,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import type { VisaDestinationOptionWithImage } from '@/features/onboarding/types/visaDestination';

const SELECTED_BORDER = '#386EFF';
const FOOTER_CONTENT_HEIGHT = 72;
const GLASS_FADE_HEIGHT = 64;

const readableShadow = {
  textShadowColor: 'rgba(0, 0, 0, 0.45)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 3,
} as const;

function canUseNativeBlur(): boolean {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    if (typeof UIManager.hasViewManagerConfig === 'function') {
      return UIManager.hasViewManagerConfig('ExpoBlurView');
    }

    return UIManager.getViewManagerConfig?.('ExpoBlurView') != null;
  } catch {
    return false;
  }
}

type GlassMorphFooterProps = {
  children: ReactNode;
  image: ImageSourcePropType;
  cardHeight: number;
};

function GlassMorphFooter({
  children,
  image,
  cardHeight,
}: GlassMorphFooterProps) {
  const nativeBlur = canUseNativeBlur();
  const totalHeight = FOOTER_CONTENT_HEIGHT + GLASS_FADE_HEIGHT;

  const alignedImageStyle = {
    position: 'absolute' as const,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%' as const,
    height: cardHeight,
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.glassFooter, { height: totalHeight }]}
    >
      <View style={[styles.glassBackdrop, { height: totalHeight }]}>
        <Image
          source={image}
          resizeMode="cover"
          blurRadius={Platform.OS === 'ios' && !nativeBlur ? 22 : 0}
          style={alignedImageStyle}
        />

        {nativeBlur ? (
          <BlurView
            intensity={Platform.OS === 'ios' ? 34 : 72}
            tint="dark"
            experimentalBlurMethod={
              Platform.OS === 'android' ? 'dimezisBlurView' : undefined
            }
            blurReductionFactor={3}
            style={styles.blurLayer}
          />
        ) : null}

        <Svg
          width="100%"
          height="100%"
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
        >
          <Defs>
            <LinearGradient id="glassFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000000" stopOpacity="0" />
              <Stop offset="0.55" stopColor="#000000" stopOpacity="0.08" />
              <Stop offset="0.85" stopColor="#000000" stopOpacity="0.2" />
              <Stop offset="1" stopColor="#000000" stopOpacity="0.34" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#glassFade)" />
        </Svg>

        <View style={styles.glassEdge} pointerEvents="none" />
      </View>

      <View style={styles.glassContent}>{children}</View>
    </View>
  );
}

type DestinationCarouselCardProps = {
  destination: VisaDestinationOptionWithImage;
  selected: boolean;
  height: number;
  onPress: () => void;
};

export function DestinationCarouselCard({
  destination,
  selected,
  height,
  onPress,
}: DestinationCarouselCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="active:opacity-95"
    >
      <View
        className="overflow-hidden rounded-[22px]"
        style={selected ? styles.selectedCard : styles.cardShell}
      >
        <Image
          source={destination.image}
          resizeMode="cover"
          style={{ width: '100%', height }}
        />

        {selected ? (
          <View className="absolute right-4 top-4 h-7 w-7 items-center justify-center rounded-full bg-[#386EFF]">
            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
          </View>
        ) : (
          <View className="absolute right-4 top-4 h-6 w-6 rounded-full border-2 border-white" />
        )}

        <GlassMorphFooter image={destination.image} cardHeight={height}>
          <View style={styles.nameRow}>
            <CountryFlag alpha2={destination.country.alpha2} size="sm" />
            <Text
              className="flex-1 text-[16px] font-bold text-white"
              style={readableShadow}
              numberOfLines={1}
            >
              {destination.country.name}
            </Text>
          </View>
        </GlassMorphFooter>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardShell: {
    borderWidth: 0,
  },
  selectedCard: {
    borderWidth: 3,
    borderColor: SELECTED_BORDER,
    borderRadius: 22,
  },
  glassFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  glassBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    backgroundColor: 'transparent',
  },
  blurLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  glassEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  glassContent: {
    minHeight: FOOTER_CONTENT_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
