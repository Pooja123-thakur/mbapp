import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import type { PassportUploadPhase } from '@/features/onboarding/hooks/usePassportUploadMachine';

type PassportUploadStatusCardProps = {
  phase: PassportUploadPhase;
  progress: number;
  fileName: string;
  sizeLabel: string;
  onRetry?: () => void;
};

const BLUE = '#386EFF';
const GREEN = '#16A34A';
const RED = '#E74D4D';

export function PassportUploadStatusCard({
  phase,
  progress,
  fileName,
  sizeLabel,
  onRetry,
}: PassportUploadStatusCardProps) {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(
    new Animated.Value(phase === 'success' ? 1 : 0),
  ).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress / 100,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [progress, progressAnim]);

  useEffect(() => {
    Animated.timing(successAnim, {
      toValue: phase === 'success' ? 1 : 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [phase, successAnim]);

  const barColor = successAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [BLUE, GREEN],
  });

  const resolvedBarColor = phase === 'failed' ? RED : barColor;

  const percent = Math.max(0, Math.min(100, Math.round(progress)));
  const isFailed = phase === 'failed';
  const isSuccess = phase === 'success';

  return (
    <View className="rounded-xl border border-[#dfe5f8] bg-[#f8fafe] px-4 py-3.5">
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View
            className={
              isFailed
                ? 'h-5 w-5 items-center justify-center rounded-full bg-[#fde9e9]'
                : 'h-5 w-5 items-center justify-center rounded-full bg-[#e4ebff]'
            }
          >
            <Ionicons
              name="document-text-outline"
              size={10}
              color={isFailed ? RED : '#386EFF'}
            />
          </View>
          <Text
            className="max-w-[220px] text-[11px] font-semibold text-[#3a4256]"
            numberOfLines={1}
          >
            {fileName}
          </Text>
        </View>

        {isSuccess ? (
          <Ionicons name="checkmark-circle" size={15} color={GREEN} />
        ) : isFailed ? (
          <Ionicons name="alert-circle" size={15} color={RED} />
        ) : (
          <Ionicons name="sync-outline" size={14} color="#8f9ab7" />
        )}
      </View>

      <View className="h-[5px] overflow-hidden rounded-full bg-[#d9e2f5]">
        <Animated.View
          style={{
            height: '100%',
            width: progressAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ['0%', '100%'],
            }),
            backgroundColor: resolvedBarColor,
          }}
        />
      </View>

      <View className="mt-2.5 flex-row items-center justify-between">
        <Text
          className={
            isFailed
              ? 'text-[10px] text-[#a15b5b]'
              : 'text-[10px] text-[#8d96ad]'
          }
        >
          {isSuccess
            ? 'Upload Successful'
            : isFailed
              ? 'Upload failed! Please try again.'
              : sizeLabel}
        </Text>
        {isFailed ? (
          <Pressable accessibilityRole="button" onPress={onRetry} hitSlop={8}>
            <Text className="text-[10px] font-semibold text-[#386EFF]">
              Try Again
            </Text>
          </Pressable>
        ) : (
          <Text className="text-[10px] font-semibold text-[#677392]">
            {percent}%
          </Text>
        )}
      </View>
    </View>
  );
}
