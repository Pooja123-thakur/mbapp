import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { toast } from '@/components/ui/toast';
import {
  REVIEW_ISSUES,
  REVIEW_READINESS,
  REVIEW_READY_ITEMS,
  REVIEW_SUMMARY_SECTIONS,
  type ReviewSummarySection,
} from '@/features/application/constants/review-step-data';

function ReviewReadinessRing() {
  const size = 72;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference - (REVIEW_READINESS.percent / 100) * circumference;

  return (
    <View style={styles.ringWrap}>
      <Svg height={size} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke="#e8ecf5"
          strokeWidth={stroke}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke="#22A06B"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth={stroke}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={styles.ringPercent}>{REVIEW_READINESS.percent}%</Text>
        <Text style={styles.ringLabel}>READY</Text>
      </View>
    </View>
  );
}

function SummarySectionCard({ section }: { section: ReviewSummarySection }) {
  const [expanded, setExpanded] = useState(section.id === 'personal');
  const isComplete = section.status === 'complete';

  return (
    <View style={styles.summaryCard}>
      <Pressable
        accessibilityRole="button"
        onPress={() => setExpanded((current) => !current)}
        style={styles.summaryHeader}
      >
        <View
          style={[
            styles.summaryIcon,
            { backgroundColor: isComplete ? '#E8F8EF' : '#FEECEC' },
          ]}
        >
          <Ionicons
            color={isComplete ? '#22A06B' : '#E74C3C'}
            name={section.icon}
            size={18}
          />
        </View>
        <View style={styles.summaryCopy}>
          <Text style={styles.summaryTitle}>{section.title}</Text>
          <Text style={styles.summaryMeta}>{section.fieldCount} fields</Text>
        </View>
        <View
          style={[
            styles.summaryStatus,
            isComplete
              ? styles.summaryStatusComplete
              : styles.summaryStatusMissing,
          ]}
        >
          <Text
            style={[
              styles.summaryStatusText,
              isComplete
                ? styles.summaryStatusTextComplete
                : styles.summaryStatusTextMissing,
            ]}
          >
            {isComplete ? 'Complete' : 'Missing'}
          </Text>
        </View>
        <Ionicons
          color="#8c95ac"
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.summaryBody}>
          {section.fields.map((field) => (
            <View key={field.label} style={styles.summaryFieldRow}>
              <View style={styles.summaryFieldCopy}>
                <Text style={styles.summaryFieldLabel}>{field.label}</Text>
                <Text style={styles.summaryFieldValue}>{field.value}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={18} color="#22A06B" />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function ReviewContent() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.pageTitle}>Review & Submit</Text>
      <Text style={styles.pageSubtitle}>
        Review your application before submitting. Ensure all information is
        accurate and complete.
      </Text>

      <View style={styles.readinessCard}>
        <ReviewReadinessRing />
        <View style={styles.readinessCopy}>
          <Text style={styles.readinessTitle}>Application Ready</Text>
          <Text style={styles.readinessDescription}>
            Your application is nearly complete. Fix the remaining issues to
            submit.
          </Text>
          <View style={styles.readinessBadges}>
            <View style={styles.issueBadge}>
              <Text style={styles.issueBadgeText}>
                ✕ {REVIEW_READINESS.issueCount} Issues
              </Text>
            </View>
            <View style={styles.completeBadge}>
              <Text style={styles.completeBadgeText}>
                ✓ {REVIEW_READINESS.completeCount} Complete
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Issues To Fix</Text>
          <View style={styles.sectionCountIssue}>
            <Text style={styles.sectionCountIssueText}>
              {REVIEW_READINESS.issueCount}
            </Text>
          </View>
        </View>

        {REVIEW_ISSUES.map((issue) => (
          <View key={issue.id} style={styles.issueRow}>
            <Ionicons color={issue.iconColor} name={issue.icon} size={20} />
            <View style={styles.issueCopy}>
              <Text style={styles.issueTitle}>{issue.title}</Text>
              <Text style={styles.issueDescription}>{issue.description}</Text>
            </View>
            {issue.actionVariant === 'upload' ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => toast.info('Upload coming soon.')}
                style={styles.uploadButton}
              >
                <Ionicons color="#fff" name="cloud-upload-outline" size={14} />
                <Text style={styles.uploadButtonText}>{issue.actionLabel}</Text>
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => toast.info('Complete section coming soon.')}
              >
                <Text style={styles.completeLink}>{issue.actionLabel}</Text>
              </Pressable>
            )}
          </View>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.readyHeaderLeft}>
            <View style={styles.readyIcon}>
              <Ionicons color="#22A06B" name="checkmark-circle" size={18} />
            </View>
            <Text style={styles.sectionTitle}>Ready</Text>
          </View>
          <View style={styles.sectionCountReady}>
            <Text style={styles.sectionCountReadyText}>
              {REVIEW_READINESS.completeCount}
            </Text>
          </View>
        </View>

        {REVIEW_READY_ITEMS.map((item) => (
          <View key={item.id} style={styles.readyRow}>
            <Ionicons
              color="#22A06B"
              name="checkmark-circle-outline"
              size={18}
            />
            <View style={styles.readyCopy}>
              <Text style={styles.readyTitle}>{item.title}</Text>
              <Text style={styles.readySubtitle}>{item.subtitle}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => toast.info(`Viewing ${item.title}.`)}
              style={styles.viewButton}
            >
              <Ionicons color="#386EFF" name="eye-outline" size={14} />
              <Text style={styles.viewButtonText}>View</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.summarySection}>
        <Text style={styles.summaryHeading}>Application Summary</Text>
        <Text style={styles.summarySubheading}>
          All sections of your visa application.
        </Text>
        {REVIEW_SUMMARY_SECTIONS.map((section) => (
          <SummarySectionCard key={section.id} section={section} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  pageTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pageSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  readinessCard: {
    flexDirection: 'row',
    gap: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
  },
  ringWrap: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  ringPercent: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  ringLabel: {
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  readinessCopy: {
    flex: 1,
    gap: 6,
  },
  readinessTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  readinessDescription: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  readinessBadges: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  issueBadge: {
    borderRadius: 999,
    backgroundColor: '#FEECEC',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  issueBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E74C3C',
  },
  completeBadge: {
    borderRadius: 999,
    backgroundColor: '#E8F8EF',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  completeBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  sectionCountIssue: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FEECEC',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  sectionCountIssueText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#E74C3C',
  },
  sectionCountReady: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#E8F8EF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  sectionCountReadyText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  readyHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  readyIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8F8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  issueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  issueCopy: {
    flex: 1,
    gap: 4,
  },
  issueTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  issueDescription: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    backgroundColor: '#386EFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  uploadButtonText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  completeLink: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  readyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  readyCopy: {
    flex: 1,
    gap: 2,
  },
  readyTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  readySubtitle: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    backgroundColor: '#EEF3FF',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  viewButtonText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  summarySection: {
    gap: 10,
  },
  summaryHeading: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  summarySubheading: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCopy: {
    flex: 1,
    gap: 2,
  },
  summaryTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  summaryMeta: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  summaryStatus: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  summaryStatusComplete: {
    backgroundColor: '#E8F8EF',
  },
  summaryStatusMissing: {
    backgroundColor: '#FEECEC',
  },
  summaryStatusText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
  },
  summaryStatusTextComplete: {
    color: '#22A06B',
  },
  summaryStatusTextMissing: {
    color: '#E74C3C',
  },
  summaryBody: {
    borderTopWidth: 1,
    borderTopColor: '#eef2f8',
    padding: 14,
    gap: 12,
  },
  summaryFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryFieldCopy: {
    flex: 1,
    gap: 2,
  },
  summaryFieldLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  summaryFieldValue: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
});
