import { type ReactNode, useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { useAuthNavigation } from '@/features/auth/hooks/useAuthNavigation';
import { DestinationHeroAnimation } from '@/features/onboarding/components/destination-hero-animation';
import { DestinationProcessingCard } from '@/features/onboarding/components/destination-processing-card';
import { useDestinationProcessing } from '@/features/onboarding/hooks/useDestinationProcessing';

function AnimatedProcessingCard({
  index,
  children,
}: {
  index: number;
  children: ReactNode;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 520,
      delay: 320 + index * 140,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [index, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [36, 0],
  });

  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

export function DestinationProcessingScreen() {
  const { width, height } = useWindowDimensions();
  const { finishOnboarding } = useAuthNavigation();
  const { steps, allCompleted } = useDestinationProcessing();

  const horizontalPadding = Math.max(
    16,
    Math.min(24, Math.floor(width * 0.055)),
  );

  return (
    <SafeAreaView
      className="flex-1 bg-white"
      edges={['top', 'left', 'right', 'bottom']}
    >
      <ScrollView
        bounces={false}
        scrollEnabled={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: horizontalPadding,
          paddingTop: Math.max(20, height * 0.04),
          paddingBottom: 108,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center">
          <DestinationHeroAnimation />

          <Text className="mt-2 text-center text-[24px] font-semibold leading-8 text-[#111318]">
            Finding destinations for you....
          </Text>

          <Text className="mt-3 max-w-[320px] text-center text-[16px] leading-6 text-[#6D7482]">
            Curating visa-friendly options based on your details
          </Text>
        </View>

        <View className="mt-8 gap-3">
          {steps.map((step, index) => (
            <AnimatedProcessingCard key={step.id} index={index}>
              <DestinationProcessingCard step={step} />
            </AnimatedProcessingCard>
          ))}
        </View>
      </ScrollView>

      <View className="border-t border-[#EBEEF5] bg-white px-4 pb-4 pt-3">
        <Button
          label="Let's Get Started"
          variant="primary"
          disabled={!allCompleted}
          onPress={finishOnboarding}
        />
      </View>
    </SafeAreaView>
  );
}
