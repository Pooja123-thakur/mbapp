import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DocsFolderHeroIcon } from '@/features/docs/constants/docsAssets';
import {
  DOCS_APPLICATIONS,
  DOCS_READINESS,
  DOCS_SCREEN_BACKGROUND,
} from '@/features/docs/constants/docsData';
import { HomeApplicationCardIllustration } from '@/features/home/components/home-application-card-illustration';
import { scaleHomeSize } from '@/features/home/constants/homeLayout';

function DocsReadinessCard() {
  const progressWidth = `${DOCS_READINESS.scorePercent}%` as `${number}%`;

  return (
    <View style={styles.readinessCard}>
      <View style={styles.readinessTopRow}>
        <Text style={styles.readinessLabel}>Readiness Score</Text>
        <View style={styles.readinessRightCopy}>
          <Text style={styles.readinessUploaded}>
            {DOCS_READINESS.uploadedLabel}
          </Text>
          <Text style={styles.readinessMissing}>
            {DOCS_READINESS.missingLabel}
          </Text>
        </View>
      </View>

      <View style={styles.readinessPercentRow}>
        <Text style={styles.readinessPercentValue}>
          {DOCS_READINESS.scorePercent}
        </Text>
        <Text style={styles.readinessPercentSymbol}>%</Text>
      </View>

      <View style={styles.readinessTrack}>
        <View style={[styles.readinessFill, { width: progressWidth }]} />
      </View>

      <View style={styles.breakdownRow}>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownCompleted}>
            {DOCS_READINESS.completed}
          </Text>
          <Text style={styles.breakdownLabel}>Completed</Text>
        </View>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownReview}>{DOCS_READINESS.inReview}</Text>
          <Text style={styles.breakdownLabel}>In Review</Text>
        </View>
        <View style={styles.breakdownItem}>
          <Text style={styles.breakdownPending}>{DOCS_READINESS.pending}</Text>
          <Text style={styles.breakdownLabel}>Pending</Text>
        </View>
      </View>
    </View>
  );
}

type DocsApplicationCardProps = {
  item: (typeof DOCS_APPLICATIONS)[number];
  screenWidth: number;
  onPressView: () => void;
};

function DocsApplicationCard({
  item,
  screenWidth,
  onPressView,
}: DocsApplicationCardProps) {
  const progressWidth = `${item.progressPercent}%` as `${number}%`;
  const cardRadius = scaleHomeSize(screenWidth, 24);
  const topCopyPaddingRight = scaleHomeSize(screenWidth, 108);

  return (
    <View style={[styles.cardShadow, { borderRadius: cardRadius }]}>
      <LinearGradient
        colors={['#FFFFFF', '#E1E9FF']}
        end={{ x: 0.5, y: 1 }}
        start={{ x: 0.5, y: 0 }}
        style={[styles.applicationCard, { borderRadius: cardRadius }]}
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

        <View style={styles.applicationHeaderRow}>
          <View
            style={[
              styles.applicationCopy,
              { paddingRight: topCopyPaddingRight },
            ]}
          >
            <Text style={styles.countryTitle}>{item.countryName}</Text>
            <View style={styles.schengenBadge}>
              <View style={styles.schengenDot} />
              <Text style={styles.schengenBadgeText}>Schengen Visa</Text>
            </View>
            <Text style={styles.metaLabel}>Application ID</Text>
            <View style={styles.idRow}>
              <Text style={styles.applicationId}>{item.applicationId}</Text>
              <Ionicons name="copy-outline" size={16} color="#8c95ac" />
            </View>
          </View>
        </View>

        <View style={styles.sectionDivider} />

        <View style={styles.actionRow}>
          <View style={styles.actionCopyWrap}>
            <View style={styles.actionIconWrap}>
              <Ionicons name="documents" size={16} color="#386EFF" />
            </View>
            <View>
              <Text style={styles.actionLabel}>New Action</Text>
              <Text style={styles.actionTitle}>Documents</Text>
            </View>
          </View>
          <View style={styles.durationRow}>
            <Ionicons name="time-outline" size={14} color="#8c95ac" />
            <Text style={styles.durationText}>{item.durationLabel}</Text>
          </View>
        </View>

        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            {item.progressPercent}% completed
          </Text>
          <Text style={styles.progressStepText}>
            Step {item.currentStep} of {item.totalSteps}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: progressWidth }]} />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={onPressView}
          style={styles.viewDocumentsButton}
        >
          <Text style={styles.viewDocumentsText}>View my documents</Text>
          <Ionicons name="arrow-forward" size={16} color="#fff" />
        </Pressable>
      </LinearGradient>
    </View>
  );
}

export function DocsHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  return (
    <View style={styles.root}>
      <View
        pointerEvents="none"
        style={[styles.notchCover, { height: insets.top }]}
      />

      <ScrollView
        bounces
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 12,
            paddingBottom: 24,
          },
        ]}
      >
        <View style={styles.heroRow}>
          <DocsFolderHeroIcon height={56} width={56} />
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>Documents</Text>
            <Text style={styles.heroSubtitle}>
              Upload or download all required supporting documents for your
              applications.
            </Text>
          </View>
        </View>

        <DocsReadinessCard />

        {DOCS_APPLICATIONS.map((item) => (
          <DocsApplicationCard
            key={item.id}
            item={item}
            screenWidth={screenWidth}
            onPressView={() => router.push('/docs/application-details')}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: DOCS_SCREEN_BACKGROUND,
  },
  notchCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: DOCS_SCREEN_BACKGROUND,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 14,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroCopy: {
    flex: 1,
    gap: 4,
    paddingTop: 2,
  },
  heroTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  heroSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  readinessCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
    gap: 8,
  },
  readinessTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  readinessLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  readinessRightCopy: {
    alignItems: 'flex-end',
    gap: 2,
    flexShrink: 1,
  },
  readinessUploaded: {
    fontSize: 13,
    lineHeight: 17,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    textAlign: 'right',
  },
  readinessMissing: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
    textAlign: 'right',
  },
  readinessPercentRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  readinessPercentValue: {
    fontSize: 32,
    lineHeight: 34,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  readinessPercentSymbol: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
    marginBottom: 2,
  },
  readinessTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#e8ecf5',
    overflow: 'hidden',
  },
  readinessFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  breakdownRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  breakdownItem: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#f7f9fc',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 2,
  },
  breakdownCompleted: {
    fontSize: 18,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#4ABC40',
  },
  breakdownReview: {
    fontSize: 18,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  breakdownPending: {
    fontSize: 18,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#E74C3C',
  },
  breakdownLabel: {
    fontSize: 11,
    lineHeight: 14,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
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
  applicationCard: {
    padding: 16,
    overflow: 'hidden',
    gap: 10,
  },
  illustrationLayer: {
    position: 'absolute',
    zIndex: 0,
  },
  applicationHeaderRow: {
    zIndex: 1,
  },
  applicationCopy: {
    gap: 6,
    minWidth: 0,
  },
  countryTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  schengenBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#E1E9FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  schengenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  schengenBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  metaLabel: {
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
    lineHeight: 20,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: 'rgba(140, 149, 172, 0.16)',
    marginVertical: 4,
    zIndex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    zIndex: 1,
  },
  actionCopyWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  actionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(225, 233, 255, 0.65)',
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
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: 96,
    paddingTop: 2,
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
    zIndex: 1,
  },
  progressText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  progressStepText: {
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
    zIndex: 1,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#386EFF',
  },
  viewDocumentsButton: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    zIndex: 1,
  },
  viewDocumentsText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
});
