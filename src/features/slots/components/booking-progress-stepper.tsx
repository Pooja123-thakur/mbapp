import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { scaleSlotsSize } from '@/features/slots/constants/slotsLayout';
import {
  BOOKING_PROGRESS_STEPS,
  type BookingProgressStepKey,
} from '@/features/slots/types/appointmentSlots';

type BookingProgressStepperProps = {
  currentStep: BookingProgressStepKey;
};

function getSegmentColor(segmentIndex: number, currentIndex: number): string {
  const endIndex = segmentIndex + 1;

  if (endIndex < currentIndex) {
    return '#386EFF';
  }

  if (endIndex === currentIndex) {
    return '#386EFF';
  }

  if (segmentIndex === currentIndex) {
    return '#ECEDEE';
  }

  return '#ECEDEE';
}

export function BookingProgressStepper({
  currentStep,
}: BookingProgressStepperProps) {
  const { width } = useWindowDimensions();
  const currentIndex = BOOKING_PROGRESS_STEPS.findIndex(
    (step) => step.key === currentStep,
  );
  const circleSize = scaleSlotsSize(width, 22);
  const connectorHeight = scaleSlotsSize(width, 2);
  const labelFontSize = scaleSlotsSize(width, 9);
  const labelLineHeight = scaleSlotsSize(width, 12);
  const stepCount = BOOKING_PROGRESS_STEPS.length;

  return (
    <View style={styles.stepper}>
      <View style={styles.stepperTrack}>
        <View
          pointerEvents="none"
          style={[
            styles.connectorRail,
            {
              top: circleSize / 2 - connectorHeight / 2,
              height: connectorHeight,
              left: `${100 / stepCount / 2}%`,
              right: `${100 / stepCount / 2}%`,
            },
          ]}
        >
          {BOOKING_PROGRESS_STEPS.slice(0, -1).map((step, segmentIndex) => (
            <View
              key={`segment-${step.key}`}
              style={[
                styles.connectorSegment,
                {
                  backgroundColor: getSegmentColor(segmentIndex, currentIndex),
                },
              ]}
            />
          ))}
        </View>

        {BOOKING_PROGRESS_STEPS.map((step, index) => {
          const isFuture = index > currentIndex;
          const isReached = index <= currentIndex;
          const isSecuredStep = step.key === 'secured';

          const circleStyle = isFuture
            ? styles.stepCircleFuture
            : isSecuredStep && isReached
              ? styles.stepCircleSecured
              : styles.stepCircleCompleted;

          const numberStyle = isFuture
            ? styles.stepNumberFuture
            : styles.stepNumberActive;

          const labelStyle = isFuture
            ? styles.stepLabelFuture
            : isSecuredStep && isReached
              ? styles.stepLabelSecured
              : styles.stepLabelActive;

          return (
            <View key={step.key} style={styles.stepColumn}>
              <View style={styles.stepTopRow}>
                <View
                  style={[
                    circleStyle,
                    {
                      width: circleSize,
                      height: circleSize,
                      borderRadius: circleSize / 2,
                    },
                    isReached && !isFuture ? styles.stepCircleShadow : null,
                  ]}
                >
                  <Text
                    style={[
                      numberStyle,
                      { fontSize: scaleSlotsSize(width, 10) },
                    ]}
                  >
                    {index + 1}
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  {
                    fontSize: labelFontSize,
                    lineHeight: labelLineHeight,
                    marginTop: scaleSlotsSize(width, 6),
                  },
                  labelStyle,
                ]}
                numberOfLines={2}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    marginBottom: 12,
  },
  stepperTrack: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  connectorRail: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectorSegment: {
    flex: 1,
    height: '100%',
  },
  stepColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    zIndex: 1,
  },
  stepTopRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleShadow: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  stepCircleCompleted: {
    backgroundColor: '#386EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleSecured: {
    backgroundColor: '#4ABC40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleFuture: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEDEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberActive: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  stepNumberFuture: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  stepLabel: {
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    paddingHorizontal: 1,
  },
  stepLabelActive: {
    color: '#386EFF',
  },
  stepLabelSecured: {
    color: '#0DA500',
  },
  stepLabelFuture: {
    color: '#8c95ac',
  },
});
