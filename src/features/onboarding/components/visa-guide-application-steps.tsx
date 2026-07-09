import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ROW_HEIGHT = 92;
const ROW_GAP = 10;
const PROGRESS_TRACK_WIDTH = 38;
const STEP_CARD_RADIUS = {
  borderTopLeftRadius: 4,
  borderTopRightRadius: 16,
  borderBottomRightRadius: 16,
  borderBottomLeftRadius: 16,
} as const;

export type ApplicationStep = {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: 'default' | 'success';
};

export const VISA_APPLICATION_STEPS: ApplicationStep[] = [
  {
    id: 'checklist',
    title: 'Document Checklist',
    description:
      'Get a personalised checklist based on your profile and trip purpose.',
    icon: 'clipboard-outline',
  },
  {
    id: 'upload',
    title: 'Upload documents',
    description:
      "Upload your documents securely. We'll scan and extract details.",
    icon: 'cloud-upload-outline',
  },
  {
    id: 'appointment',
    title: 'Book appointment',
    description: 'Choose a date and time that works best for you.',
    icon: 'calendar-outline',
  },
  {
    id: 'review',
    title: 'Expert review',
    description:
      "Our experts review your application for accuracy and completeness. We'll scan and extract details.",
    icon: 'document-text-outline',
  },
  {
    id: 'decision',
    title: 'Visa decision',
    description: 'Track your application status till your visa decision.',
    icon: 'checkmark-circle-outline',
    tone: 'success',
  },
];

const STEP_AUTO_PLAY_MS = 2500;

type VisaGuideApplicationStepsProps = {
  countryName: string;
  overviewDescription?: string;
  steps?: ApplicationStep[];
  isActive?: boolean;
  autoPlayIntervalMs?: number;
  onStepPress?: (index: number) => void;
};

function StepCard({
  step,
  index,
  activeStepCount,
  onPress,
}: {
  step: ApplicationStep;
  index: number;
  activeStepCount: number;
  onPress?: () => void;
}) {
  const isActive = index < activeStepCount;
  const isSuccessTone = step.tone === 'success' && !isActive;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.stepCard,
        isActive && styles.stepCardActive,
        isSuccessTone && styles.stepCardSuccess,
      ]}
    >
      {isActive ? (
        <View style={styles.stepIconWrap}>
          <Ionicons name={step.icon} size={18} color="#386EFF" />
        </View>
      ) : null}

      <Text
        style={[
          styles.stepTitle,
          isActive && styles.stepTitleActive,
          isSuccessTone && styles.stepTitleSuccess,
        ]}
      >
        {step.title}
      </Text>
      <Text
        style={[
          styles.stepDescription,
          isActive && styles.stepDescriptionActive,
        ]}
      >
        {step.description}
      </Text>
    </Pressable>
  );
}

export function VisaGuideApplicationSteps({
  countryName,
  overviewDescription,
  steps = VISA_APPLICATION_STEPS,
  isActive = true,
  autoPlayIntervalMs = STEP_AUTO_PLAY_MS,
  onStepPress,
}: VisaGuideApplicationStepsProps) {
  const [activeStepCount, setActiveStepCount] = useState(1);
  const [trackHeight, setTrackHeight] = useState(0);
  const progressHeight = useSharedValue(0);
  const previousStepRef = useRef(1);
  const resolvedSteps = steps.length > 0 ? steps : VISA_APPLICATION_STEPS;
  const maxStepCount = resolvedSteps.length;

  const estimatedTrackHeight =
    maxStepCount * ROW_HEIGHT + (maxStepCount - 1) * ROW_GAP;
  const railHeight = trackHeight || estimatedTrackHeight;

  useEffect(() => {
    if (!isActive) {
      return;
    }

    setActiveStepCount(1);
    previousStepRef.current = 1;

    const timer = setInterval(() => {
      setActiveStepCount((current) =>
        current >= maxStepCount ? 1 : current + 1,
      );
    }, autoPlayIntervalMs);

    return () => clearInterval(timer);
  }, [autoPlayIntervalMs, isActive, maxStepCount]);

  useEffect(() => {
    if (railHeight <= 0) {
      return;
    }

    const isLoopReset =
      previousStepRef.current === maxStepCount && activeStepCount === 1;
    previousStepRef.current = activeStepCount;

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    const targetHeight = (activeStepCount / maxStepCount) * railHeight;

    if (isLoopReset) {
      progressHeight.value = targetHeight;
      return;
    }

    progressHeight.value = withTiming(targetHeight, {
      duration: 650,
      easing: Easing.out(Easing.cubic),
    });
  }, [activeStepCount, maxStepCount, progressHeight, railHeight]);

  const fillStyle = useAnimatedStyle(() => ({
    height: progressHeight.value,
  }));

  return (
    <Animated.View entering={FadeIn.duration(280)} style={styles.container}>
      <Text style={styles.heading}>Application Steps</Text>
      <Text style={styles.subheading}>
        {overviewDescription ||
          `Follow these steps to apply for your ${countryName} visa.`}
      </Text>

      <View
        style={styles.timeline}
        onLayout={(event) => {
          const nextHeight = Math.round(event.nativeEvent.layout.height);
          if (nextHeight > 0 && nextHeight !== trackHeight) {
            setTrackHeight(nextHeight);
          }
        }}
      >
        <View style={[styles.progressRail, { height: railHeight }]}>
          <View style={styles.progressTrack} />
          <Animated.View style={[styles.progressFill, fillStyle]} />
        </View>

        <View style={styles.stepsList}>
          {resolvedSteps.map((step, index) => {
            const stepNumber = index + 1;
            const isReached = stepNumber <= activeStepCount;

            return (
              <View key={step.id} style={styles.stepRow}>
                <View style={styles.railSlot}>
                  <Text
                    style={[
                      styles.railNumber,
                      isReached && styles.railNumberActive,
                    ]}
                  >
                    {stepNumber}
                  </Text>
                </View>

                <StepCard
                  step={step}
                  index={index}
                  activeStepCount={activeStepCount}
                  onPress={() => {
                    setActiveStepCount(index + 1);
                    onStepPress?.(index);
                  }}
                />
              </View>
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 22,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  subheading: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    color: '#5c6478',
  },
  timeline: {
    marginTop: 18,
    position: 'relative',
  },
  progressRail: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: PROGRESS_TRACK_WIDTH,
    borderRadius: 20,
    overflow: 'hidden',
  },
  progressTrack: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#e8f0ff',
  },
  progressFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#386EFF',
  },
  stepsList: {
    gap: ROW_GAP,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
    minHeight: ROW_HEIGHT,
  },
  railSlot: {
    width: PROGRESS_TRACK_WIDTH,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  railNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6a92ff',
  },
  railNumberActive: {
    color: '#fff',
  },
  stepCard: {
    flex: 1,
    minHeight: ROW_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#eef3ff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  stepCardActive: {
    ...STEP_CARD_RADIUS,
    backgroundColor: '#386EFF',
  },
  stepCardSuccess: {
    backgroundColor: '#eaf8ef',
  },
  stepIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#386EFF',
  },
  stepTitleActive: {
    color: '#fff',
  },
  stepTitleSuccess: {
    color: '#1f9d55',
  },
  stepDescription: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: '#8c95ac',
  },
  stepDescriptionActive: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
});
