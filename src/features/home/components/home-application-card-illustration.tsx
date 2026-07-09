import { memo, useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { scaleHomeSize } from '@/features/home/constants/homeLayout';

const DOTTED_MAP = require('../../../../assets/home/application-card/dotted-map-bg.png');
const PASSPORT_FLAG = require('../../../../assets/home/application-card/passport-flag-illustration.png');

type HomeApplicationCardIllustrationProps = {
  screenWidth: number;
};

const DESIGN = {
  mapWidth: 220,
  mapHeight: 248,
  mapRight: -8,
  passportWidth: 118,
  passportHeight: 102,
  passportTop: 42,
  passportRight: 6,
} as const;

function HomeApplicationCardIllustrationComponent({
  screenWidth,
}: HomeApplicationCardIllustrationProps) {
  const sizes = useMemo(() => {
    const mapWidth = scaleHomeSize(screenWidth, DESIGN.mapWidth);
    const mapHeight = scaleHomeSize(screenWidth, DESIGN.mapHeight);
    const illustrationWidth = scaleHomeSize(screenWidth, DESIGN.passportWidth);
    const illustrationHeight = scaleHomeSize(
      screenWidth,
      DESIGN.passportHeight,
    );
    const mapRight = scaleHomeSize(screenWidth, DESIGN.mapRight);

    return {
      illustrationWidth,
      illustrationHeight,
      mapWidth,
      mapHeight,
      wrapWidth: mapWidth,
      wrapHeight: mapHeight,
      mapRight,
      passportTop: Math.round(
        mapHeight * (DESIGN.passportTop / DESIGN.mapHeight),
      ),
      passportRight: Math.round(
        mapWidth * (DESIGN.passportRight / DESIGN.mapWidth),
      ),
    };
  }, [screenWidth]);

  return (
    <View
      collapsable={false}
      renderToHardwareTextureAndroid
      style={[
        styles.illustrationWrap,
        { width: sizes.wrapWidth, height: sizes.wrapHeight },
      ]}
    >
      <View
        collapsable={false}
        style={[
          styles.dottedMap,
          {
            width: sizes.mapWidth,
            height: sizes.mapHeight,
            right: sizes.mapRight,
          },
        ]}
      >
        <Image
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          source={DOTTED_MAP}
          style={{ width: sizes.mapWidth, height: sizes.mapHeight }}
        />
      </View>
      <View
        collapsable={false}
        style={[
          styles.passportIllustration,
          {
            top: sizes.passportTop,
            right: sizes.passportRight,
          },
        ]}
      >
        <Image
          accessibilityIgnoresInvertColors
          resizeMode="contain"
          source={PASSPORT_FLAG}
          style={{
            width: sizes.illustrationWidth,
            height: sizes.illustrationHeight,
          }}
        />
      </View>
    </View>
  );
}

export const HomeApplicationCardIllustration = memo(
  HomeApplicationCardIllustrationComponent,
);

const styles = StyleSheet.create({
  illustrationWrap: {
    position: 'relative',
    overflow: 'visible',
  },
  dottedMap: {
    position: 'absolute',
    top: 0,
    right: 0,
    opacity: 1,
  },
  passportIllustration: {
    position: 'absolute',
    zIndex: 1,
  },
});
