import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

import type { DestinationStepStatus } from '@/features/onboarding/hooks/useDestinationProcessing';

type DestinationStatusIndicatorProps = {
  status: DestinationStepStatus;
  size?: number;
};

export function DestinationStatusIndicator({
  status,
  size = 30,
}: DestinationStatusIndicatorProps) {
  const rotate = useRef(new Animated.Value(0)).current;
  const successPulse = useRef(
    new Animated.Value(status === 'completed' ? 1 : 0.94),
  ).current;

  useEffect(() => {
    if (status !== 'processing') {
      rotate.stopAnimation();
      return;
    }

    const loop = Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    rotate.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [rotate, status]);

  useEffect(() => {
    if (status !== 'completed') {
      successPulse.stopAnimation();
      successPulse.setValue(0.94);
      return;
    }

    Animated.spring(successPulse, {
      toValue: 1,
      friction: 7,
      tension: 75,
      useNativeDriver: true,
    }).start();
  }, [status, successPulse]);

  if (status === 'completed') {
    return (
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#16A01C',
          transform: [{ scale: successPulse }],
        }}
      >
        <Ionicons
          name="checkmark"
          size={Math.max(15, Math.floor(size * 0.55))}
          color="#fff"
        />
      </Animated.View>
    );
  }

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ECF1FB',
      }}
    >
      <Animated.View
        style={{
          width: Math.max(18, size - 8),
          height: Math.max(18, size - 8),
          borderRadius: size,
          borderWidth: 3,
          borderColor: '#C6D5FA',
          borderTopColor: '#5C8DFF',
          transform: [{ rotate: spin }],
          opacity: status === 'pending' ? 0.55 : 1,
        }}
      />
    </View>
  );
}
