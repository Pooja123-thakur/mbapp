import { StyleSheet, Text, View } from 'react-native';

import { DOCUMENTS_READINESS } from '@/features/application/constants/documents-step-data';

export function DocumentsReadinessSection() {
  const progressWidth = `${DOCUMENTS_READINESS.scorePercent}%` as `${number}%`;

  return (
    <View style={styles.section}>
      <View style={styles.scoreRow}>
        <View style={styles.scoreColumn}>
          <Text style={styles.label}>Readiness Score</Text>
          <Text style={styles.score}>{DOCUMENTS_READINESS.scorePercent}%</Text>
        </View>
        <View style={styles.stats}>
          <Text style={styles.statPrimary}>
            {DOCUMENTS_READINESS.uploadedCount}/{DOCUMENTS_READINESS.totalCount}{' '}
            uploaded
          </Text>
          <Text style={styles.statWarning}>
            {DOCUMENTS_READINESS.requiredMissing} required missing
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: progressWidth }]} />
      </View>

      <View style={styles.breakdownRow}>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownApproved}>
            {DOCUMENTS_READINESS.approved}
          </Text>
          <Text style={styles.breakdownLabel}>Approved</Text>
        </View>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownReview}>
            {DOCUMENTS_READINESS.inReview}
          </Text>
          <Text style={styles.breakdownLabel}>In Review</Text>
        </View>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownMissing}>
            {DOCUMENTS_READINESS.missing}
          </Text>
          <Text style={styles.breakdownLabel}>Missing</Text>
        </View>
      </View>
    </View>
  );
}

export function DocumentsReadinessCard() {
  return (
    <View style={styles.card}>
      <DocumentsReadinessSection />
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
  },
  section: {
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#eef2f8',
    paddingTop: 12,
    marginTop: 2,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  scoreColumn: {
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  score: {
    fontSize: 28,
    lineHeight: 32,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  stats: {
    alignItems: 'flex-end',
    gap: 4,
    paddingBottom: 2,
  },
  statPrimary: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  statWarning: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#e8ecf5',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  breakdownRow: {
    flexDirection: 'row',
    gap: 8,
  },
  breakdownItem: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#f7f9fc',
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  breakdownApproved: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  breakdownReview: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  breakdownMissing: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#E74C3C',
  },
  breakdownLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
});
