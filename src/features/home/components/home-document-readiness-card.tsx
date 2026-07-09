import { Ionicons } from '@expo/vector-icons';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { HomeIcon } from '@/features/home/components/home-icon';
import { scaleHomeSize } from '@/features/home/constants/homeLayout';
import type { HomeDocumentReadiness } from '@/features/home/types/homeDashboard';

type HomeDocumentReadinessCardProps = {
  readiness: HomeDocumentReadiness;
  screenWidth: number;
  onPressReviewChecklist?: () => void;
};

function HomeDocumentReadinessCardComponent({
  readiness,
  screenWidth,
  onPressReviewChecklist,
}: HomeDocumentReadinessCardProps) {
  const sizes = useMemo(() => {
    const cardRadius = scaleHomeSize(screenWidth, 20);
    const cardPadding = scaleHomeSize(screenWidth, 16);
    const illustrationSize = scaleHomeSize(screenWidth, 104);

    return {
      cardRadius,
      cardPadding,
      illustrationSize,
      titleSize: scaleHomeSize(screenWidth, 15),
      subtitleSize: scaleHomeSize(screenWidth, 12),
      percentSize: scaleHomeSize(screenWidth, 28),
      completeLabelSize: scaleHomeSize(screenWidth, 11),
      warningTextSize: scaleHomeSize(screenWidth, 13),
      buttonTextSize: scaleHomeSize(screenWidth, 14),
      topRowGap: scaleHomeSize(screenWidth, 10),
      sectionGap: scaleHomeSize(screenWidth, 12),
    };
  }, [screenWidth]);

  const remainingLabel = `${readiness.remainingDocumentsCount} Document${
    readiness.remainingDocumentsCount === 1 ? '' : 's'
  } remaining`;

  return (
    <View
      style={[
        styles.card,
        {
          borderRadius: sizes.cardRadius,
          padding: sizes.cardPadding,
          gap: sizes.sectionGap,
        },
      ]}
    >
      <View style={[styles.topRow, { gap: sizes.topRowGap }]}>
        <HomeIcon
          height={sizes.illustrationSize}
          name="document-readiness"
          width={sizes.illustrationSize}
        />

        <View style={styles.infoColumn}>
          <View style={styles.appointmentRow}>
            <HomeIcon name="calendar" size={16} />
            <Text
              numberOfLines={2}
              style={[styles.appointmentTitle, { fontSize: sizes.titleSize }]}
            >
              {readiness.appointmentLabel}
            </Text>
          </View>
          <Text
            numberOfLines={2}
            style={[styles.documentsPrepared, { fontSize: sizes.subtitleSize }]}
          >
            {readiness.documentsPreparedLabel}
          </Text>
        </View>

        <View style={styles.percentColumn}>
          <Text style={[styles.percentValue, { fontSize: sizes.percentSize }]}>
            {readiness.completePercent}%
          </Text>
          <Text
            style={[styles.percentLabel, { fontSize: sizes.completeLabelSize }]}
          >
            Complete
          </Text>
        </View>
      </View>

      <View style={styles.warningBanner}>
        <Ionicons name="warning-outline" size={16} color="#D97706" />
        <Text
          numberOfLines={1}
          style={[styles.warningText, { fontSize: sizes.warningTextSize }]}
        >
          {remainingLabel}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        style={styles.primaryButton}
        onPress={
          onPressReviewChecklist ??
          (() => toast.info('Document checklist coming soon.'))
        }
      >
        <Text
          numberOfLines={1}
          style={[styles.primaryButtonText, { fontSize: sizes.buttonTextSize }]}
        >
          {readiness.ctaLabel}
        </Text>
        <Ionicons
          name="arrow-forward"
          size={16}
          color="#fff"
          style={styles.buttonIcon}
        />
      </Pressable>
    </View>
  );
}

export const HomeDocumentReadinessCard = memo(
  HomeDocumentReadinessCardComponent,
);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: 'rgba(225, 233, 255, 0.9)',
    backgroundColor: '#fff',
    shadowColor: '#ACA7A7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
    gap: 4,
    justifyContent: 'center',
  },
  appointmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appointmentTitle: {
    flex: 1,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    lineHeight: 20,
  },
  documentsPrepared: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    lineHeight: 17,
  },
  percentColumn: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexShrink: 0,
    minWidth: 56,
  },
  percentValue: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
    lineHeight: 32,
  },
  percentLabel: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    backgroundColor: '#FFF6E8',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  warningText: {
    flex: 1,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#C26B0A',
  },
  primaryButton: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
    flexShrink: 1,
  },
  buttonIcon: {
    flexShrink: 0,
  },
});
