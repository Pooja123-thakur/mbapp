import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { HomeApplicationCardIllustration } from '@/features/home/components/home-application-card-illustration';
import { scaleHomeSize } from '@/features/home/constants/homeLayout';
import type { HomeActiveApplication } from '@/features/home/types/homeDashboard';

const COMPLETED_GREEN = '#22A06B';

type HomeActiveApplicationCardProps = {
  application: HomeActiveApplication;
  screenWidth: number;
  onPressViewDetails?: () => void;
  onPressContinue?: () => void;
};

function HomeActiveApplicationCardComponent({
  application,
  screenWidth,
  onPressViewDetails,
  onPressContinue,
}: HomeActiveApplicationCardProps) {
  const isReadyForReview = application.applicationStatus === 'ready_for_review';
  const progressWidth = `${application.progressPercent}%` as `${number}%`;
  const accentColor = isReadyForReview ? COMPLETED_GREEN : '#386EFF';
  const cardRadius = useMemo(
    () => scaleHomeSize(screenWidth, 24),
    [screenWidth],
  );
  const topCopyPaddingRight = useMemo(
    () => scaleHomeSize(screenWidth, 108),
    [screenWidth],
  );

  const handleCopyId = () => {
    toast.success(`Application ID copied: ${application.applicationId}`);
  };

  return (
    <View style={[styles.cardShadow, { borderRadius: cardRadius }]}>
      <LinearGradient
        colors={['#FFFFFF', '#E1E9FF']}
        end={{ x: 0.5, y: 1 }}
        start={{ x: 0.5, y: 0 }}
        style={[styles.card, { borderRadius: cardRadius }]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.illustrationLayer,
            {
              top: -scaleHomeSize(screenWidth, 16),
              right: -scaleHomeSize(screenWidth, 16),
            },
          ]}
        >
          <HomeApplicationCardIllustration screenWidth={screenWidth} />
        </View>

        <View style={styles.topRow}>
          <View style={[styles.topCopy, { paddingRight: topCopyPaddingRight }]}>
            <Text style={styles.countryName}>{application.country.name}</Text>
            <View style={styles.visaBadge}>
              <View style={styles.visaDot} />
              <Text style={styles.visaBadgeText}>
                {application.visaTypeLabel}
              </Text>
            </View>
            <Text style={styles.metaLabel}>Application ID</Text>
            <View style={styles.idRow}>
              <Text style={styles.applicationId}>
                {application.applicationId}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copy application ID"
                onPress={handleCopyId}
                hitSlop={8}
              >
                <Ionicons name="copy-outline" size={16} color="#8c95ac" />
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.sectionDivider} />

        <View style={styles.contentSection}>
          <View style={styles.actionRow}>
            <View
              style={[
                styles.actionIconWrap,
                isReadyForReview && styles.actionIconWrapCompleted,
              ]}
            >
              <Ionicons
                color={accentColor}
                name={isReadyForReview ? 'checkmark-circle' : 'person'}
                size={16}
              />
            </View>
            <View style={styles.actionCopy}>
              <Text style={[styles.actionLabel, { color: accentColor }]}>
                {application.actionLabel}
              </Text>
              <Text style={styles.actionTitle}>{application.actionTitle}</Text>
              {isReadyForReview && application.actionDescription ? (
                <Text style={styles.actionDescription}>
                  {application.actionDescription}
                </Text>
              ) : null}
            </View>
            {!isReadyForReview ? (
              <View style={styles.durationWrap}>
                <Ionicons name="time-outline" size={14} color="#8c95ac" />
                <Text style={styles.durationText}>
                  Takes - {application.estimatedMinutes}min
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.progressHeader}>
            <Text style={[styles.progressText, { color: accentColor }]}>
              {application.progressPercent}% completed
            </Text>
            <Text style={[styles.progressText, { color: accentColor }]}>
              Step {application.currentStep} of {application.totalSteps}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: progressWidth, backgroundColor: accentColor },
              ]}
            />
          </View>
        </View>

        <View style={styles.footerRow}>
          <Pressable
            accessibilityRole="button"
            onPress={onPressViewDetails}
            style={styles.outlineButton}
          >
            <Text style={styles.outlineButtonText}>
              {isReadyForReview ? 'View Summary' : 'View Details'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onPressContinue}
            style={[
              styles.primaryButton,
              isReadyForReview && styles.primaryButtonCompleted,
            ]}
          >
            <Text
              ellipsizeMode="tail"
              numberOfLines={1}
              style={styles.primaryButtonText}
            >
              {isReadyForReview
                ? 'Review Application'
                : 'Continue to application'}
            </Text>
            <Ionicons
              color="#fff"
              name="arrow-forward"
              size={16}
              style={styles.primaryButtonIcon}
            />
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
}

export const HomeActiveApplicationCard = memo(
  HomeActiveApplicationCardComponent,
);

const styles = StyleSheet.create({
  cardShadow: {
    borderWidth: 1.5,
    borderColor: 'rgba(225, 233, 255, 0.3)',
    shadowColor: '#ACA7A7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    overflow: 'hidden',
  },
  card: {
    padding: 16,
    overflow: 'hidden',
  },
  illustrationLayer: {
    position: 'absolute',
    zIndex: 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    zIndex: 1,
  },
  topCopy: {
    flex: 1,
    gap: 6,
    minWidth: 0,
  },
  countryName: {
    fontSize: 26,
    lineHeight: 32,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  visaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#E1E9FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  visaDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  visaBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  metaLabel: {
    marginTop: 2,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  applicationId: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: 'rgba(140, 149, 172, 0.16)',
    marginVertical: 14,
  },
  contentSection: {
    gap: 10,
    marginBottom: 14,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  actionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(225, 233, 255, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconWrapCompleted: {
    backgroundColor: '#E8F8EF',
  },
  actionCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  actionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  actionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  actionDescription: {
    marginTop: 2,
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  durationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: 96,
  },
  durationText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
    flexShrink: 1,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(221, 229, 247, 0.9)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
  },
  outlineButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#b8ccff',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  outlineButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  primaryButton: {
    flex: 1.15,
    minHeight: 46,
    minWidth: 0,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  primaryButtonCompleted: {
    backgroundColor: COMPLETED_GREEN,
  },
  primaryButtonText: {
    flexShrink: 1,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  primaryButtonIcon: {
    flexShrink: 0,
  },
});
