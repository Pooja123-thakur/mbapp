import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ProcessingRadialLoader } from '@/features/onboarding/components/processing-radial-loader';

type PaymentSuccessAnimationProps = {
  size?: number;
  onComplete?: () => void;
};

export function PaymentSuccessAnimation({
  size = 88,
  onComplete,
}: PaymentSuccessAnimationProps) {
  const exitProgress = useSharedValue(0);
  const loaderOpacity = useSharedValue(1);
  const successScale = useSharedValue(0.35);
  const successOpacity = useSharedValue(0);
  const checkScale = useSharedValue(0.4);

  useEffect(() => {
    const completeTimer = setTimeout(() => {
      onComplete?.();
    }, 2800);

    exitProgress.value = withDelay(
      1500,
      withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }),
    );

    loaderOpacity.value = withDelay(
      1880,
      withTiming(0, { duration: 180, easing: Easing.out(Easing.cubic) }),
    );

    successOpacity.value = withDelay(
      1540,
      withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }),
    );

    successScale.value = withDelay(
      1540,
      withSpring(1, { damping: 13, stiffness: 170 }),
    );

    checkScale.value = withDelay(
      1720,
      withSequence(
        withSpring(1.14, { damping: 10, stiffness: 220 }),
        withSpring(1, { damping: 12, stiffness: 180 }),
      ),
    );

    return () => clearTimeout(completeTimer);
  }, [
    checkScale,
    exitProgress,
    loaderOpacity,
    onComplete,
    successOpacity,
    successScale,
  ]);

  const loaderStyle = useAnimatedStyle(() => ({
    opacity: loaderOpacity.value,
  }));

  const successCircleStyle = useAnimatedStyle(() => ({
    opacity: successOpacity.value,
    transform: [{ scale: successScale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  return (
    <View style={[styles.container, { width: size + 72, height: size + 72 }]}>
      <Animated.View style={[styles.loaderLayer, loaderStyle]}>
        <ProcessingRadialLoader
          variant="payment"
          size={size + 64}
          exitProgress={exitProgress}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.successCircle,
          { width: size, height: size, borderRadius: size / 2 },
          successCircleStyle,
        ]}
      >
        <Animated.View style={checkStyle}>
          <Ionicons name="checkmark" size={size * 0.44} color="#fff" />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCircle: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#A8E8B8',
    shadowColor: '#7FD49A',
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
