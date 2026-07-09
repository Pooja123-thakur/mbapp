import { Ionicons } from '@expo/vector-icons';
import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApplicationHorizontalStepper } from '@/features/application/components/application-horizontal-stepper';
import { ApplicationSummaryCard } from '@/features/application/components/application-summary-card';
import {
  APPLICATION_PAGE_BG,
  APPLICATION_TOTAL_STEPS,
} from '@/features/application/constants/applicationSteps';

type ApplicationShellProps = {
  step: number;
  stepSubtitle: string;
  nextAction: string;
  progressPercent: number;
  contentKey?: number | string;
  children: ReactNode;
  primaryLabel: string;
  secondaryLabel?: string;
  onPressHeaderBack?: () => void;
  onPressFooterBack?: () => void;
  onPressPrimary?: () => void;
};

export function ApplicationShell({
  step,
  stepSubtitle,
  nextAction,
  progressPercent,
  contentKey,
  children,
  primaryLabel,
  secondaryLabel = 'Back',
  onPressHeaderBack,
  onPressFooterBack,
  onPressPrimary,
}: ApplicationShellProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go to home"
          onPress={onPressHeaderBack}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={20} color="#1a1a2e" />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle}>Visa Application</Text>
          <Text style={styles.headerSubtitle}>
            Step {step} of {APPLICATION_TOTAL_STEPS}
          </Text>
        </View>
        <View style={styles.draftBadge}>
          <Text style={styles.draftBadgeText}>Draft</Text>
        </View>
      </View>

      <ScrollView
        key={contentKey ?? step}
        bounces
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <ApplicationHorizontalStepper currentStep={step} />

        <ApplicationSummaryCard
          nextAction={nextAction}
          progressPercent={progressPercent}
          showDocumentsReadiness={step === 6}
          step={step}
          stepSubtitle={stepSubtitle}
        />

        {children}
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onPressFooterBack}
          style={styles.footerBackButton}
        >
          <Ionicons name="chevron-back" size={16} color="#5c6478" />
          <Text numberOfLines={1} style={styles.footerBackText}>
            {secondaryLabel}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onPressPrimary}
          style={styles.primaryButton}
        >
          <Text numberOfLines={1} style={styles.primaryButtonText}>
            {primaryLabel}
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: APPLICATION_PAGE_BG,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  headerSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  draftBadge: {
    borderRadius: 999,
    backgroundColor: '#FFF4E5',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  draftBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 14,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: APPLICATION_PAGE_BG,
  },
  footerBackButton: {
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: '38%',
    maxWidth: '42%',
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d7deea',
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 10,
  },
  footerBackText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#5c6478',
    flexShrink: 1,
  },
  primaryButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
  primaryButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
    flexShrink: 1,
  },
});
