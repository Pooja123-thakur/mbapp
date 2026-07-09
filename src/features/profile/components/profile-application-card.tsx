import { Profile } from 'iconsax-react-nativejs';
import { ArrowRight, Clock, Copy } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import type { ProfileApplication } from '@/features/profile/constants/profileData';

const ACTION_ACCENT = '#386EFF';

type ProfileApplicationCardProps = {
  application: ProfileApplication;
  onPressCta?: () => void;
};

export function ProfileApplicationCard({
  application,
  onPressCta,
}: ProfileApplicationCardProps) {
  const progressWidth = `${application.progressPercent}%` as `${number}%`;

  const handleCopyId = () => {
    toast.success(`Application ID copied: ${application.applicationId}`);
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.countryRow}>
          <CountryFlag alpha2={application.countryAlpha2} size="md" />
          <View style={styles.countryCopy}>
            <Text style={styles.countryName}>{application.countryName}</Text>
            <View style={styles.visaBadge}>
              <View style={styles.visaDot} />
              <Text style={styles.visaBadgeText}>
                {application.visaTypeLabel}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.idBlock}>
          <Text style={styles.metaLabel}>Application ID</Text>
          <View style={styles.idRow}>
            <Text style={styles.applicationId}>
              {application.applicationId}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Copy application ID"
              hitSlop={8}
              onPress={handleCopyId}
            >
              <Copy color="#8c95ac" size={16} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.actionRow}>
        <View style={styles.actionIconWrap}>
          <Profile color={ACTION_ACCENT} size={22} variant="Bulk" />
        </View>
        <View style={styles.actionCopy}>
          <Text style={styles.actionLabel}>{application.actionLabel}</Text>
          <Text style={styles.actionTitle}>{application.actionTitle}</Text>
        </View>
        <View style={styles.durationWrap}>
          <Clock color="#8c95ac" size={14} strokeWidth={2} />
          <Text style={styles.durationText}>
            Takes - {application.estimatedMinutes}min
          </Text>
        </View>
      </View>

      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>
          {application.progressPercent}% completed
        </Text>
        <Text style={styles.progressText}>
          Step {application.currentStep} Of {application.totalSteps}
        </Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: progressWidth }]} />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onPressCta}
        style={styles.ctaButton}
      >
        <Text style={styles.ctaButtonText}>{application.ctaLabel}</Text>
        <ArrowRight color="#fff" size={16} strokeWidth={2.2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    padding: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  countryCopy: {
    flex: 1,
    gap: 6,
    minWidth: 0,
  },
  countryName: {
    fontSize: 20,
    lineHeight: 24,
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
    backgroundColor: '#E8F0FF',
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
  idBlock: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  metaLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  applicationId: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(140, 149, 172, 0.16)',
    marginVertical: 14,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  actionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F0FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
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
    color: ACTION_ACCENT,
  },
  actionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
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
    marginBottom: 8,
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
    backgroundColor: '#E8ECF5',
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  ctaButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  ctaButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
});
