import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import type { DestinationProcessingStep } from '@/features/onboarding/hooks/useDestinationProcessing';

import { DestinationStatusIndicator } from './destination-status-indicator';

type DestinationProcessingCardProps = {
  step: DestinationProcessingStep;
};

export function DestinationProcessingCard({
  step,
}: DestinationProcessingCardProps) {
  const isCompleted = step.status === 'completed';
  const isPending = step.status === 'pending';

  return (
    <View
      className="w-full flex-row items-center rounded-2xl border px-4 py-3.5"
      style={{
        borderColor: isCompleted ? '#D2ECD3' : '#E4E8F1',
        backgroundColor: isCompleted ? '#FAFFFA' : '#FFFFFF',
        opacity: isPending ? 0.72 : 1,
      }}
    >
      <View
        className="items-center justify-center rounded-full"
        style={{
          width: 36,
          height: 36,
          backgroundColor: isCompleted ? '#DFF0E0' : '#ECF1FB',
        }}
      >
        <DestinationStatusIndicator status={step.status} size={22} />
      </View>

      <View className="ml-3 flex-1">
        <Text className="text-[17px] font-semibold leading-[22px] text-[#242836]">
          {step.title}
        </Text>
        <Text
          className="mt-1 font-medium"
          style={{
            color: isCompleted ? '#2CA535' : '#9eb8ff',
            fontSize: 13,
            lineHeight: 18,
          }}
        >
          {isCompleted ? step.successSubtitle : step.loadingSubtitle}
        </Text>
      </View>

      {isCompleted ? (
        <Ionicons
          name="sparkles"
          size={18}
          color="#2CA535"
          style={{ marginLeft: 8 }}
        />
      ) : (
        <View style={{ width: 18, marginLeft: 8 }} />
      )}
    </View>
  );
}
