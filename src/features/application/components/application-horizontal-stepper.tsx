import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { APPLICATION_STEP_LABELS } from '@/features/application/constants/applicationSteps';

const COMPLETED_COLOR = '#4ABC40';
const ACTIVE_COLOR = '#386EFF';
const INACTIVE_BORDER = '#d7deea';
const INACTIVE_TEXT = '#8c95ac';
const CONNECTOR_INACTIVE = '#e8ecf5';

const CIRCLE_SIZE = 32;

type ApplicationHorizontalStepperProps = {
  currentStep: number;
};

export function ApplicationHorizontalStepper({
  currentStep,
}: ApplicationHorizontalStepperProps) {
  const lastIndex = APPLICATION_STEP_LABELS.length - 1;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {APPLICATION_STEP_LABELS.map((label, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isActive = stepNumber === currentStep;
          const leftConnectorCompleted = index > 0 && currentStep > index;
          const rightConnectorCompleted = stepNumber < currentStep;

          return (
            <View key={label} style={styles.stepColumn}>
              <View style={styles.circleTrack}>
                {index > 0 ? (
                  <View
                    style={[
                      styles.connector,
                      leftConnectorCompleted && styles.connectorCompleted,
                    ]}
                  />
                ) : (
                  <View style={styles.connectorSpacer} />
                )}

                <View
                  style={[
                    styles.stepCircle,
                    isCompleted && styles.stepCircleCompleted,
                    isActive && styles.stepCircleActive,
                  ]}
                >
                  {isCompleted ? (
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  ) : (
                    <Text
                      style={[
                        styles.stepNumber,
                        isActive && styles.stepNumberActive,
                      ]}
                    >
                      {stepNumber}
                    </Text>
                  )}
                </View>

                {index < lastIndex ? (
                  <View
                    style={[
                      styles.connector,
                      rightConnectorCompleted && styles.connectorCompleted,
                    ]}
                  />
                ) : (
                  <View style={styles.connectorSpacer} />
                )}
              </View>

              <Text
                numberOfLines={2}
                style={[
                  styles.stepLabel,
                  isCompleted && styles.stepLabelCompleted,
                  isActive && styles.stepLabelActive,
                ]}
              >
                {label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 4,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 8,
  },
  circleTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: CIRCLE_SIZE,
  },
  connector: {
    flex: 1,
    height: 2,
    backgroundColor: CONNECTOR_INACTIVE,
    minWidth: 2,
  },
  connectorSpacer: {
    flex: 1,
    minWidth: 2,
  },
  connectorCompleted: {
    backgroundColor: COMPLETED_COLOR,
  },
  stepCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: 1.5,
    borderColor: INACTIVE_BORDER,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    zIndex: 1,
  },
  stepCircleCompleted: {
    borderColor: COMPLETED_COLOR,
    backgroundColor: COMPLETED_COLOR,
  },
  stepCircleActive: {
    borderColor: ACTIVE_COLOR,
    backgroundColor: ACTIVE_COLOR,
    shadowColor: ACTIVE_COLOR,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  stepNumber: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: INACTIVE_TEXT,
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepLabel: {
    width: '100%',
    fontSize: 9,
    lineHeight: 12,
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: INACTIVE_TEXT,
    paddingHorizontal: 1,
  },
  stepLabelActive: {
    color: ACTIVE_COLOR,
    fontFamily: 'Inter_600SemiBold',
  },
  stepLabelCompleted: {
    color: COMPLETED_COLOR,
    fontFamily: 'Inter_600SemiBold',
  },
});
