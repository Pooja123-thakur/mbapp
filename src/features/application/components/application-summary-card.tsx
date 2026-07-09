import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { DocumentsReadinessSection } from '@/features/application/components/documents-readiness-card';
import { APPLICATION_TOTAL_STEPS } from '@/features/application/constants/applicationSteps';
import { useHomeApplicationStore } from '@/features/home/store/homeApplicationStore';
import { CountryFlag } from '@/features/onboarding/components/country-flag';

type ApplicationSummaryCardProps = {
  step: number;
  stepSubtitle: string;
  progressPercent: number;
  nextAction: string;
  showDocumentsReadiness?: boolean;
};

export function ApplicationSummaryCard({
  step,
  stepSubtitle,
  progressPercent,
  nextAction,
  showDocumentsReadiness = false,
}: ApplicationSummaryCardProps) {
  const activeApplication = useHomeApplicationStore((s) => s.activeApplication);
  const country = activeApplication?.country;
  const applicationId = (
    activeApplication?.applicationId ?? 'FR245891'
  ).replace(/-/g, '');
  const countryName = country?.name ?? 'France';
  const alpha2 = country?.alpha2 ?? 'FR';
  const progressWidth = `${progressPercent}%` as `${number}%`;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.identity}>
          <CountryFlag alpha2={alpha2} size="lg" />
          <View style={styles.identityCopy}>
            <Text style={styles.countryName}>{countryName} Visa</Text>
            <Text style={styles.applicationId}>App ID: {applicationId}</Text>
          </View>
        </View>
        <View style={styles.progressCopy}>
          <Text style={styles.progressPercent}>
            {progressPercent}%
            <Text style={styles.progressLabel}> Complete</Text>
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: progressWidth }]} />
      </View>
      <Text style={styles.stepMeta}>
        Step {step} of {APPLICATION_TOTAL_STEPS} · {stepSubtitle}
      </Text>

      {showDocumentsReadiness ? <DocumentsReadinessSection /> : null}

      <View style={styles.nextActionRow}>
        <Ionicons name="arrow-forward" size={16} color="#386EFF" />
        <Text style={styles.nextActionText}>
          Next action: <Text style={styles.nextActionBold}>{nextAction}</Text>
        </Text>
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
    padding: 14,
    gap: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  identityCopy: {
    gap: 2,
    flex: 1,
  },
  countryName: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  applicationId: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  progressCopy: {
    alignItems: 'flex-end',
    gap: 2,
  },
  progressPercent: {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  progressLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#e8ecf5',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  stepMeta: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  nextActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#eef2f8',
    paddingTop: 10,
  },
  nextActionText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  nextActionBold: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
