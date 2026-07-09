import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const SEGMENT_COUNT = 8;

const ACTIVE_COLOR = '#1849D6';
const INACTIVE_COLOR = '#E1E9FF';

/** Clockwise from 12 o'clock — payment success reference only. */
const PAYMENT_STICK_COLORS = [
  '#8EC5FF',
  '#F5A8C8',
  '#C4A8F0',
  '#E8C49A',
  '#8EC5FF',
  '#F5A8C8',
  '#C4A8F0',
  '#E8C49A',
] as const;

type ProcessingRadialLoaderProps = {
  size?: number;
  stepIntervalMs?: number;
  variant?: 'default' | 'payment';
  rotating?: boolean;
  exitProgress?: SharedValue<number>;
};

function getStickColor(
  variant: 'default' | 'payment',
  index: number,
  activeIndex: number,
) {
  if (variant === 'payment') {
    return PAYMENT_STICK_COLORS[index];
  }

  return index === activeIndex ? ACTIVE_COLOR : INACTIVE_COLOR;
}

function PaymentStick({
  index,
  size,
  radius,
  segmentWidth,
  segmentHeight,
  exitProgress,
}: {
  index: number;
  size: number;
  radius: number;
  segmentWidth: number;
  segmentHeight: number;
  exitProgress?: SharedValue<number>;
}) {
  const baseAngle = (360 / SEGMENT_COUNT) * index;

  const stickStyle = useAnimatedStyle(() => {
    const exit = exitProgress?.value ?? 0;

    return {
      opacity: 1 - exit,
      transform: [
        { rotate: `${baseAngle}deg` },
        { translateY: -radius - exit * 32 },
        { scale: 1 - exit * 0.35 },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.stick,
        {
          left: (size - segmentWidth) / 2,
          top: (size - segmentHeight) / 2,
          width: segmentWidth,
          height: segmentHeight,
          backgroundColor: PAYMENT_STICK_COLORS[index],
        },
        stickStyle,
      ]}
    />
  );
}

function DefaultSteppingLoader({
  size,
  stepIntervalMs,
}: {
  size: number;
  stepIntervalMs: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const metrics = useMemo(() => {
    const segmentWidth = Math.max(7, Math.floor(size * 0.1));
    const segmentHeight = Math.max(22, Math.floor(size * 0.3));
    const radius = Math.floor(size * 0.39);
    return { segmentWidth, segmentHeight, radius };
  }, [size]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SEGMENT_COUNT);
    }, stepIntervalMs);

    return () => clearInterval(timer);
  }, [stepIntervalMs]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View style={{ width: size, height: size }}>
        {Array.from({ length: SEGMENT_COUNT }).map((_, index) => {
          const angle = (360 / SEGMENT_COUNT) * index;
          return (
            <View
              key={index}
              style={{
                position: 'absolute',
                left: (size - metrics.segmentWidth) / 2,
                top: (size - metrics.segmentHeight) / 2,
                width: metrics.segmentWidth,
                height: metrics.segmentHeight,
                borderRadius: 999,
                backgroundColor: getStickColor('default', index, activeIndex),
                transform: [
                  { rotate: `${angle}deg` },
                  { translateY: -metrics.radius },
                ],
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

function PaymentRotatingLoader({
  size,
  rotating,
  exitProgress,
}: {
  size: number;
  rotating: boolean;
  exitProgress?: SharedValue<number>;
}) {
  const rotation = useSharedValue(0);
  const segmentWidth = Math.max(8, Math.floor(size * 0.075));
  const segmentHeight = Math.max(22, Math.floor(size * 0.22));
  const radius = Math.floor(size * 0.47);

  useEffect(() => {
    if (!rotating) {
      return;
    }

    rotation.value = 0;
    rotation.value = withRepeat(
      withTiming(360, { duration: 1100, easing: Easing.linear }),
      -1,
      false,
    );
  }, [rotation, rotating]);

  const ringStyle = useAnimatedStyle(() => {
    const exit = exitProgress?.value ?? 0;

    return {
      transform: [{ rotate: `${rotation.value * (1 - exit * 0.9)}deg` }],
    };
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View
        style={[styles.ring, { width: size, height: size }, ringStyle]}
      >
        {Array.from({ length: SEGMENT_COUNT }).map((_, index) => (
          <PaymentStick
            key={index}
            index={index}
            size={size}
            radius={radius}
            segmentWidth={segmentWidth}
            segmentHeight={segmentHeight}
            exitProgress={exitProgress}
          />
        ))}
      </Animated.View>
    </View>
  );
}

export function ProcessingRadialLoader({
  size = 72,
  stepIntervalMs = 95,
  variant = 'default',
  rotating = true,
  exitProgress,
}: ProcessingRadialLoaderProps) {
  if (variant === 'payment') {
    return (
      <PaymentRotatingLoader
        size={size}
        rotating={rotating}
        exitProgress={exitProgress}
      />
    );
  }

  return <DefaultSteppingLoader size={size} stepIntervalMs={stepIntervalMs} />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'relative',
  },
  stick: {
    position: 'absolute',
    borderRadius: 999,
  },
});
