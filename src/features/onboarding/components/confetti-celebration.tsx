import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const CONFETTI_COLORS = [
  '#B8D4FF',
  '#A8C8FF',
  '#9BB8FF',
  '#FFE9A8',
  '#FFD98A',
  '#FFD0C8',
  '#FFC8D8',
  '#C4F0D4',
  '#B0E8C8',
  '#D4C8FF',
  '#C8B8FF',
  '#B8EEFF',
  '#E0ECFF',
];

const CELEBRATION_WAVES = [
  { count: 36, baseDelay: 0, power: 1 },
  { count: 30, baseDelay: 130, power: 0.94 },
  { count: 24, baseDelay: 260, power: 0.88 },
] as const;

type ConfettiShape = 'streamer' | 'strip' | 'rect' | 'dot';

type ConfettiPieceConfig = {
  id: number;
  delay: number;
  riseDuration: number;
  hangDuration: number;
  fallDuration: number;
  totalDuration: number;
  peakX: number;
  peakY: number;
  fallX: number;
  fallY: number;
  width: number;
  height: number;
  color: string;
  shape: ConfettiShape;
  startRotation: number;
  spin: number;
  opacity: number;
};

type ConfettiCelebrationProps = {
  active?: boolean;
  durationMs?: number;
  onComplete?: () => void;
};

function pickShape(): ConfettiShape {
  const roll = Math.random();
  if (roll < 0.28) return 'streamer';
  if (roll < 0.56) return 'strip';
  if (roll < 0.8) return 'rect';
  return 'dot';
}

function getShapeDimensions(shape: ConfettiShape): {
  width: number;
  height: number;
} {
  switch (shape) {
    case 'streamer':
      return {
        width: 5 + Math.random() * 3,
        height: 18 + Math.random() * 14,
      };
    case 'strip':
      return {
        width: 6 + Math.random() * 3,
        height: 12 + Math.random() * 10,
      };
    case 'rect':
      return {
        width: 7 + Math.random() * 4,
        height: 7 + Math.random() * 4,
      };
    case 'dot':
      return {
        width: 6 + Math.random() * 2.5,
        height: 6 + Math.random() * 2.5,
      };
  }
}

function getBorderRadius(shape: ConfettiShape, width: number): number {
  if (shape === 'dot') return width / 2;
  return 2;
}

function createCelebrationPieces(
  screenWidth: number,
  screenHeight: number,
  durationMs: number,
): ConfettiPieceConfig[] {
  const pieces: ConfettiPieceConfig[] = [];
  let id = 0;

  for (const wave of CELEBRATION_WAVES) {
    for (let index = 0; index < wave.count; index += 1) {
      const shape = pickShape();
      const { width, height } = getShapeDimensions(shape);

      const angleDeg = -82 + Math.random() * 164;
      const angleRad = (angleDeg * Math.PI) / 180;
      const power = (0.5 + Math.random() * 0.5) * wave.power;

      const riseDuration = durationMs * (0.13 + Math.random() * 0.09);
      const hangDuration = 90 + Math.random() * 110;
      const fallDuration = durationMs * (0.46 + Math.random() * 0.22);

      const horizontalReach = screenWidth * 0.54 * power;
      const verticalReach = screenHeight * 0.62 * power;

      const peakX = Math.sin(angleRad) * horizontalReach;
      const peakY = -Math.cos(angleRad) * verticalReach;
      const fallX = peakX + Math.sin(angleRad) * (60 + Math.random() * 100);
      const fallY = peakY + screenHeight * (0.42 + Math.random() * 0.18);

      pieces.push({
        id,
        delay: wave.baseDelay + Math.random() * 70,
        riseDuration,
        hangDuration,
        fallDuration,
        totalDuration: riseDuration + hangDuration + fallDuration,
        peakX,
        peakY,
        fallX,
        fallY,
        width,
        height,
        color: CONFETTI_COLORS[(id + index) % CONFETTI_COLORS.length]!,
        shape,
        startRotation: Math.random() * 360,
        spin: (Math.random() > 0.5 ? 1 : -1) * (480 + Math.random() * 720),
        opacity: 0.62 + Math.random() * 0.26,
      });

      id += 1;
    }
  }

  return pieces;
}

function ConfettiPiece({ config }: { config: ConfettiPieceConfig }) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(config.startRotation);
  const scale = useSharedValue(0.3);
  const opacity = useSharedValue(config.opacity);

  useEffect(() => {
    scale.value = withDelay(
      config.delay,
      withTiming(1, {
        duration: 220,
        easing: Easing.out(Easing.back(1.4)),
      }),
    );

    opacity.value = withDelay(
      config.delay,
      withSequence(
        withTiming(config.opacity, { duration: 120 }),
        withDelay(
          Math.max(0, config.totalDuration * 0.8 - 120),
          withTiming(0, { duration: config.totalDuration * 0.2 }),
        ),
      ),
    );

    translateY.value = withDelay(
      config.delay,
      withSequence(
        withTiming(config.peakY, {
          duration: config.riseDuration,
          easing: Easing.out(Easing.cubic),
        }),
        withTiming(config.peakY - 10, {
          duration: config.hangDuration * 0.45,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(config.peakY + 6, {
          duration: config.hangDuration * 0.55,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(config.fallY, {
          duration: config.fallDuration,
          easing: Easing.in(Easing.quad),
        }),
      ),
    );

    translateX.value = withDelay(
      config.delay,
      withSequence(
        withTiming(config.peakX, {
          duration: config.riseDuration,
          easing: Easing.out(Easing.cubic),
        }),
        withTiming(config.peakX + (config.fallX - config.peakX) * 0.12, {
          duration: config.hangDuration,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(config.fallX, {
          duration: config.fallDuration,
          easing: Easing.out(Easing.quad),
        }),
      ),
    );

    rotate.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(config.startRotation + config.spin, {
          duration: 600 + Math.random() * 400,
          easing: Easing.linear,
        }),
        -1,
        false,
      ),
    );
  }, [config, opacity, rotate, scale, translateX, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.piece,
        {
          width: config.width,
          height: config.height,
          marginLeft: -config.width / 2,
          marginTop: -config.height / 2,
          borderRadius: getBorderRadius(config.shape, config.width),
          backgroundColor: config.color,
        },
        animatedStyle,
      ]}
    />
  );
}

export function ConfettiCelebration({
  active = true,
  durationMs = 4000,
  onComplete,
}: ConfettiCelebrationProps) {
  const { width, height } = useWindowDimensions();
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const pieces = useMemo(
    () => createCelebrationPieces(width, height, durationMs),
    [width, height, durationMs],
  );

  useEffect(() => {
    if (!active) {
      return;
    }

    const maxEnd = pieces.reduce(
      (max, piece) => Math.max(max, piece.delay + piece.totalDuration),
      durationMs,
    );

    const timer = setTimeout(() => {
      onCompleteRef.current?.();
    }, maxEnd + 160);

    return () => clearTimeout(timer);
  }, [active, durationMs, pieces]);

  if (!active) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.overlay}>
      <View
        style={[
          styles.cannonOrigin,
          {
            left: width / 2,
            bottom: 52,
          },
        ]}
      >
        {pieces.map((piece) => (
          <ConfettiPiece key={piece.id} config={piece} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    elevation: 999,
    overflow: 'hidden',
  },
  cannonOrigin: {
    position: 'absolute',
    width: 0,
    height: 0,
  },
  piece: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
