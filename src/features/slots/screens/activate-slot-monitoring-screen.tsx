import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/back-button';
import { Button } from '@/components/ui/button';
import { FocusStatusBar } from '@/components/ui/focus-status-bar';
import {
  formatSlotAlertChannels,
  formatSlotAlertTimingLabel,
  resolveSlotAlertFlowFooterTopPadding,
  resolveSlotAlertFlowScrollPadding,
  scaleSlotAlertFlowSize,
  SLOT_ALERT_MONITORING_PLANS,
} from '@/features/slots/constants/slotAlertFlow';
import { resolveSlotsHorizontalPadding } from '@/features/slots/constants/slotsLayout';
import { useSlotAlertFlowStore } from '@/features/slots/store/slotAlertFlowStore';

import SlotMonitoringHeroIcon from '../../../../assets/slots/slot-monitoring-hero.svg';

function RadioIndicator({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
      {selected ? <View style={styles.radioInner} /> : null}
    </View>
  );
}

function SummaryRow({
  icon,
  label,
  value,
  width,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  width: number;
}) {
  return (
    <View style={styles.summaryRow}>
      <View
        style={[
          styles.summaryIconWrap,
          {
            width: scaleSlotAlertFlowSize(width, 32),
            height: scaleSlotAlertFlowSize(width, 32),
            borderRadius: scaleSlotAlertFlowSize(width, 16),
          },
        ]}
      >
        <Ionicons name={icon} size={16} color="#386EFF" />
      </View>
      <View style={styles.summaryCopy}>
        <Text
          style={[
            styles.summaryLabel,
            { fontSize: scaleSlotAlertFlowSize(width, 11) },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.summaryValue,
            { fontSize: scaleSlotAlertFlowSize(width, 13) },
          ]}
          numberOfLines={2}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

export function ActivateSlotMonitoringScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const context = useSlotAlertFlowStore((state) => state.context);
  const preferredTiming = useSlotAlertFlowStore(
    (state) => state.preferredTiming,
  );
  const emailAlerts = useSlotAlertFlowStore((state) => state.emailAlerts);
  const pushAlerts = useSlotAlertFlowStore((state) => state.pushAlerts);
  const selectedPlanId = useSlotAlertFlowStore((state) => state.selectedPlanId);
  const setSelectedPlanId = useSlotAlertFlowStore(
    (state) => state.setSelectedPlanId,
  );

  const heroSize = scaleSlotAlertFlowSize(width, 93);
  const footerBottomPad = Math.max(insets.bottom, 12);
  const isCompactLayout = width < 360;

  const scrollBottomPadding = resolveSlotAlertFlowScrollPadding(width);

  if (!context) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FocusStatusBar style="dark" />
        <View
          style={[
            styles.missingState,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <BackButton onPress={() => router.back()} className="mb-0" />
          <Text style={styles.missingTitle}>Monitoring setup unavailable</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FocusStatusBar style="dark" />

      <View style={[styles.topBar, { paddingHorizontal: horizontalPadding }]}>
        <BackButton onPress={() => router.back()} className="mb-0" />
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: scrollBottomPadding,
          },
        ]}
      >
        <View style={styles.heroWrap}>
          <SlotMonitoringHeroIcon
            width={heroSize}
            height={heroSize}
            accessibilityLabel="Slot monitoring active"
          />
        </View>

        <View style={styles.locationBadge}>
          <Text
            style={[
              styles.locationBadgeText,
              { fontSize: scaleSlotAlertFlowSize(width, 11) },
            ]}
          >
            {context.vfsCenterBadgeLabel}
          </Text>
        </View>

        <Text
          style={[
            styles.title,
            isCompactLayout && styles.titleCompact,
            { fontSize: scaleSlotAlertFlowSize(width, 22) },
          ]}
        >
          Activate Slot Monitoring
        </Text>

        <View
          style={[
            styles.preferenceSummaryCard,
            { padding: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          <SummaryRow
            icon="time-outline"
            label="Preferred Time"
            value={formatSlotAlertTimingLabel(preferredTiming)}
            width={width}
          />
          <View style={styles.summaryDivider} />
          <SummaryRow
            icon="notifications-outline"
            label="Alert on"
            value={formatSlotAlertChannels(emailAlerts, pushAlerts)}
            width={width}
          />
        </View>

        <Text
          style={[
            styles.sectionTitle,
            { fontSize: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          Choose Plan
        </Text>

        <View style={styles.planList}>
          {SLOT_ALERT_MONITORING_PLANS.map((plan) => {
            const selected = selectedPlanId === plan.id;

            return (
              <Pressable
                key={plan.id}
                accessibilityRole="button"
                onPress={() => setSelectedPlanId(plan.id)}
                style={[
                  styles.planCard,
                  plan.popular && styles.planCardWithBadge,
                  selected && styles.planCardSelected,
                  { padding: scaleSlotAlertFlowSize(width, 14) },
                ]}
              >
                {plan.popular ? (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularBadgeText}>Most Popular</Text>
                  </View>
                ) : null}
                <RadioIndicator selected={selected} />
                <Text
                  style={[
                    styles.planLabel,
                    { fontSize: scaleSlotAlertFlowSize(width, 14) },
                  ]}
                >
                  {plan.label}
                </Text>
                <Text
                  style={[
                    styles.planPrice,
                    { fontSize: scaleSlotAlertFlowSize(width, 14) },
                  ]}
                >
                  ${plan.price}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={[
            styles.infoBanner,
            {
              padding: scaleSlotAlertFlowSize(width, 12),
              gap: scaleSlotAlertFlowSize(width, 8),
            },
          ]}
        >
          <Ionicons name="megaphone-outline" size={16} color="#386EFF" />
          <Text
            style={[
              styles.infoBannerText,
              { fontSize: scaleSlotAlertFlowSize(width, 12) },
            ]}
          >
            Monitoring starts immediately after payment.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: footerBottomPad,
            paddingTop: resolveSlotAlertFlowFooterTopPadding(width),
          },
        ]}
      >
        <Button
          label="Continue"
          variant="primary"
          onPress={() => router.push('/slots/review-slot-alert-pay')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FBFBFB',
  },
  topBar: {
    paddingBottom: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
  },
  heroWrap: {
    alignItems: 'center',
    marginBottom: 16,
  },
  locationBadge: {
    alignSelf: 'center',
    borderRadius: 999,
    backgroundColor: '#FFF4E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  locationBadgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  title: {
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    lineHeight: 30,
    marginBottom: 16,
  },
  titleCompact: {
    lineHeight: 28,
  },
  preferenceSummaryCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    flexShrink: 0,
  },
  summaryCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  summaryLabel: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  summaryValue: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#EEF1F6',
    marginVertical: 12,
  },
  sectionTitle: {
    marginBottom: 10,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  planList: {
    gap: 10,
    marginBottom: 10,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    position: 'relative',
  },
  planCardWithBadge: {
    marginTop: 10,
  },
  planCardSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#F5F8FF',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 12,
    borderRadius: 999,
    backgroundColor: '#E8F7EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  popularBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1f9d55',
  },
  planLabel: {
    flex: 1,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  planPrice: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    flexShrink: 0,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D5DBE8',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioOuterSelected: {
    borderColor: '#386EFF',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#386EFF',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    marginBottom: 0,
  },
  infoBannerText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#386EFF',
    lineHeight: 18,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E8ECF5',
    backgroundColor: '#fff',
  },
  missingState: {
    flex: 1,
    paddingTop: 8,
    gap: 16,
  },
  missingTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    fontSize: 18,
  },
});
