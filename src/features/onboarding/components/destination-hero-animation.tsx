import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';

const EXPLORE_ICON_SOURCES = [
  require('../../../../assets/animations/destination-processing/hot-air-ballon.png'),
  require('../../../../assets/animations/destination-processing/flight.png'),
  require('../../../../assets/animations/destination-processing/calendar.png'),
  require('../../../../assets/animations/destination-processing/suitcase.png'),
] as const;

const ICON_SIZE = 88;
const HERO_HEIGHT = 168;

export function DestinationHeroAnimation() {
  const [iconIndex, setIconIndex] = useState(0);
  const translateY = useRef(new Animated.Value(72)).current;
  const scale = useRef(new Animated.Value(0.5)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    let cancelled = false;

    const resetValues = () => {
      translateY.setValue(72);
      scale.setValue(0.5);
      opacity.setValue(0);
    };

    const playIconCycle = (onDone: () => void) => {
      resetValues();

      animationRef.current = Animated.sequence([
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -14,
            duration: 380,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1.28,
            duration: 380,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 260,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 58,
            duration: 340,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0.62,
            duration: 340,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 280,
            useNativeDriver: true,
          }),
        ]),
      ]);

      animationRef.current.start(({ finished }) => {
        if (!finished || cancelled) {
          return;
        }

        onDone();
      });
    };

    const loop = () => {
      if (cancelled) {
        return;
      }

      playIconCycle(() => {
        if (cancelled) {
          return;
        }

        setIconIndex((current) => (current + 1) % EXPLORE_ICON_SOURCES.length);
        loop();
      });
    };

    loop();

    return () => {
      cancelled = true;
      animationRef.current?.stop();
    };
  }, [opacity, scale, translateY]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={{
          opacity,
          transform: [{ translateY }, { scale }],
        }}
      >
        <View style={styles.iconFrame}>
          <Image
            source={EXPLORE_ICON_SOURCES[iconIndex]}
            resizeMode="contain"
            style={styles.icon}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HERO_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  iconFrame: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
});
