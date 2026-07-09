import LottieView from 'lottie-react-native';
import { memo } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import {
  HOME_LOTTIE_ANIMATIONS,
  type HomeLottieAnimationKey,
} from '@/features/home/constants/homeAnimations';

type HomeLottieIllustrationProps = {
  animation: HomeLottieAnimationKey;
  width: number;
  height: number;
  style?: StyleProp<ViewStyle>;
  resizeMode?: 'contain' | 'cover' | 'center';
  /** Zooms artwork inside the frame to crop Lottie padding and hug edges. */
  contentScale?: number;
};

function HomeLottieIllustrationComponent({
  animation,
  width,
  height,
  style,
  resizeMode = 'contain',
  contentScale = 1,
}: HomeLottieIllustrationProps) {
  const scaledWidth = width * contentScale;
  const scaledHeight = height * contentScale;

  return (
    <View pointerEvents="none" style={[styles.wrap, { width, height }, style]}>
      <LottieView
        autoPlay
        loop
        resizeMode={resizeMode}
        source={HOME_LOTTIE_ANIMATIONS[animation]}
        style={[
          styles.artwork,
          {
            width: scaledWidth,
            height: scaledHeight,
          },
        ]}
      />
    </View>
  );
}

export const HomeLottieIllustration = memo(HomeLottieIllustrationComponent);

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
  artwork: {
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
});
