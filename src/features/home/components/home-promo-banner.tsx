import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { toast } from '@/components/ui/toast';
import { TravelDocumentsCollageImage } from '@/features/home/constants/homeAssets';
import { scaleHomeSize } from '@/features/home/constants/homeLayout';
import type { HomePromoBanner } from '@/features/home/types/homeDashboard';

const PROMO_GLOW_CENTER = { cx: 18, cy: 132, radius: 88 };

function PromoCardCircularGlow() {
  return (
    <Svg
      height="100%"
      pointerEvents="none"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFillObject}
      viewBox="0 0 343 134"
      width="100%"
    >
      <Defs>
        <RadialGradient
          cx="50%"
          cy="50%"
          gradientUnits="objectBoundingBox"
          id="promoCornerGlow"
          rx="50%"
          ry="50%"
        >
          <Stop offset="0%" stopColor="#6A92FF" stopOpacity="0.58" />
          <Stop offset="32%" stopColor="#CDDBFF" stopOpacity="0.42" />
          <Stop offset="62%" stopColor="#E1E9FF" stopOpacity="0.28" />
          <Stop offset="100%" stopColor="#E1E9FF" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Circle
        cx={PROMO_GLOW_CENTER.cx}
        cy={PROMO_GLOW_CENTER.cy}
        fill="url(#promoCornerGlow)"
        r={PROMO_GLOW_CENTER.radius}
      />
    </Svg>
  );
}

type HomePromoBannerProps = {
  promo: HomePromoBanner;
  screenWidth: number;
  onPressCta?: () => void;
};

export function HomePromoBannerCard({
  promo,
  screenWidth,
  onPressCta,
}: HomePromoBannerProps) {
  const sizes = useMemo(() => {
    const cardHeight = scaleHomeSize(screenWidth, 134);
    const cardRadius = scaleHomeSize(screenWidth, 12);
    const borderWidth = scaleHomeSize(screenWidth, 2.5);
    const illustrationSize = scaleHomeSize(screenWidth, 84);
    const contentPadding = scaleHomeSize(screenWidth, 16);

    return {
      cardHeight,
      cardRadius,
      borderWidth,
      illustrationSize,
      contentPadding,
    };
  }, [screenWidth]);

  return (
    <View
      style={[
        styles.cardShell,
        {
          height: sizes.cardHeight,
          borderRadius: sizes.cardRadius,
          borderWidth: sizes.borderWidth,
        },
      ]}
    >
      <View pointerEvents="none" style={styles.decorationsLayer}>
        <PromoCardCircularGlow />

        <View
          style={[
            styles.collageFrame,
            {
              width: sizes.illustrationSize,
              height: sizes.illustrationSize,
              borderTopLeftRadius: sizes.cardRadius,
            },
          ]}
        >
          <Image
            resizeMode="cover"
            source={TravelDocumentsCollageImage}
            style={styles.collageImage}
          />
        </View>
      </View>

      <View
        style={[
          styles.contentRow,
          {
            padding: sizes.contentPadding,
            paddingRight: sizes.illustrationSize + sizes.contentPadding * 0.5,
          },
        ]}
      >
        <View style={styles.copy}>
          <Text
            adjustsFontSizeToFit
            ellipsizeMode="tail"
            minimumFontScale={0.82}
            numberOfLines={1}
            style={styles.title}
          >
            {promo.title}
          </Text>
          <Text numberOfLines={2} style={styles.subtitle}>
            {promo.subtitle}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onPressCta ?? (() => toast.info('Services coming soon.'))}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaText}>{promo.ctaLabel}</Text>
            <Ionicons name="arrow-forward" size={14} color="#386EFF" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardShell: {
    position: 'relative',
    overflow: 'hidden',
    borderColor: '#F3F3F3',
    backgroundColor: '#fff',
  },
  decorationsLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  collageFrame: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    zIndex: 2,
    overflow: 'hidden',
  },
  collageImage: {
    width: '100%',
    height: '100%',
  },
  contentRow: {
    flex: 1,
    justifyContent: 'center',
    zIndex: 3,
  },
  copy: {
    gap: 6,
    minWidth: 0,
  },
  title: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#b8ccff',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ctaText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
