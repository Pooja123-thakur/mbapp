import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import {
  BellRing,
  CalendarPlus,
  Clock3,
  MapPinPlus,
} from 'lucide-react-native';
import {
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
  getSlotAlertPlan,
  resolveSlotAlertFlowFooterTopPadding,
  resolveSlotAlertFlowScrollPadding,
  scaleSlotAlertFlowSize,
} from '@/features/slots/constants/slotAlertFlow';
import { resolveSlotsHorizontalPadding } from '@/features/slots/constants/slotsLayout';
import { useSlotAlertFlowStore } from '@/features/slots/store/slotAlertFlowStore';

const NEXT_STEPS = [
  'We start monitoring immediately after payment',
  "You'll get an instant alert when a slot is available",
  'Tap the alert and book your appointment before its gone',
];

function PreferenceRow({
  Icon,
  label,
  value,
  width,
  isLast = false,
}: {
  Icon: LucideIcon;
  label: string;
  value: string;
  width: number;
  isLast?: boolean;
}) {
  const iconWrapSize = scaleSlotAlertFlowSize(width, 36);
  const iconSize = scaleSlotAlertFlowSize(width, 18);

  return (
    <View style={[styles.preferenceRow, !isLast && styles.preferenceRowBorder]}>
      <View
        style={[
          styles.preferenceIconWrap,
          {
            width: iconWrapSize,
            height: iconWrapSize,
            borderRadius: scaleSlotAlertFlowSize(width, 10),
          },
        ]}
      >
        <Icon color="#386EFF" size={iconSize} strokeWidth={2} />
      </View>
      <View style={styles.preferenceCopy}>
        <Text
          style={[
            styles.preferenceLabel,
            { fontSize: scaleSlotAlertFlowSize(width, 12) },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.preferenceValue,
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

export function ReviewSlotAlertPayScreen() {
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
  const completePayment = useSlotAlertFlowStore(
    (state) => state.completePayment,
  );

  const activePlan = getSlotAlertPlan(selectedPlanId);
  const footerBottomPad = Math.max(insets.bottom, 12);
  const cardPadding = scaleSlotAlertFlowSize(width, 14);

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
          <Text style={styles.missingTitle}>Review unavailable</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handlePay = () => {
    completePayment();
    router.replace('/slots/slot-alert-success');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FocusStatusBar style="dark" />

      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <BackButton onPress={() => router.back()} className="mb-0" />
        <View style={styles.headerCopy}>
          <Text
            style={[
              styles.headerTitle,
              { fontSize: scaleSlotAlertFlowSize(width, 18) },
            ]}
          >
            Review & Pay
          </Text>
          <Text
            style={[
              styles.headerSubtitle,
              { fontSize: scaleSlotAlertFlowSize(width, 13) },
            ]}
          >
            Please review your details before payment.
          </Text>
        </View>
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
        <Text
          style={[
            styles.sectionTitle,
            { fontSize: scaleSlotAlertFlowSize(width, 15) },
          ]}
        >
          Monitoring Preferences
        </Text>

        <View style={[styles.card, { paddingHorizontal: cardPadding }]}>
          <PreferenceRow
            Icon={MapPinPlus}
            label="Visa Center"
            value={context.countryName}
            width={width}
          />
          <PreferenceRow
            Icon={Clock3}
            label="Preferred Time"
            value={formatSlotAlertTimingLabel(preferredTiming)}
            width={width}
          />
          <PreferenceRow
            Icon={BellRing}
            label="Notify Via"
            value={formatSlotAlertChannels(emailAlerts, pushAlerts)}
            width={width}
            isLast
          />
        </View>

        <Text
          style={[
            styles.sectionTitle,
            { fontSize: scaleSlotAlertFlowSize(width, 15) },
          ]}
        >
          Subscription Plan
        </Text>

        <View style={[styles.card, { padding: cardPadding }]}>
          <View style={styles.subscriptionRow}>
            <View
              style={[
                styles.preferenceIconWrap,
                {
                  width: scaleSlotAlertFlowSize(width, 40),
                  height: scaleSlotAlertFlowSize(width, 40),
                  borderRadius: scaleSlotAlertFlowSize(width, 10),
                },
              ]}
            >
              <CalendarPlus
                color="#386EFF"
                size={scaleSlotAlertFlowSize(width, 20)}
                strokeWidth={2}
              />
            </View>
            <View style={styles.subscriptionCopy}>
              <Text
                style={[
                  styles.subscriptionTitle,
                  { fontSize: scaleSlotAlertFlowSize(width, 14) },
                ]}
              >
                {activePlan.label} plan
              </Text>
              <Text
                style={[
                  styles.subscriptionDescription,
                  { fontSize: scaleSlotAlertFlowSize(width, 12) },
                ]}
              >
                {activePlan.description}
              </Text>
            </View>
            <Text
              style={[
                styles.subscriptionPrice,
                { fontSize: scaleSlotAlertFlowSize(width, 16) },
              ]}
            >
              ${activePlan.price}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.nextStepsCard,
            { padding: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          <Text
            style={[
              styles.nextStepsTitle,
              { fontSize: scaleSlotAlertFlowSize(width, 14) },
            ]}
          >
            Whats happens next ?
          </Text>
          {NEXT_STEPS.map((step, index) => (
            <View key={step} style={styles.nextStepRow}>
              <View
                style={[
                  styles.nextStepBadge,
                  {
                    width: scaleSlotAlertFlowSize(width, 22),
                    height: scaleSlotAlertFlowSize(width, 22),
                    borderRadius: scaleSlotAlertFlowSize(width, 11),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.nextStepBadgeText,
                    { fontSize: scaleSlotAlertFlowSize(width, 11) },
                  ]}
                >
                  {index + 1}
                </Text>
              </View>
              <Text
                style={[
                  styles.nextStepText,
                  { fontSize: scaleSlotAlertFlowSize(width, 12) },
                ]}
              >
                {step}
              </Text>
            </View>
          ))}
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
        <View style={styles.totalRow}>
          <Text
            style={[
              styles.totalLabel,
              { fontSize: scaleSlotAlertFlowSize(width, 13) },
            ]}
          >
            Total
          </Text>
          <Text
            style={[
              styles.totalValue,
              { fontSize: scaleSlotAlertFlowSize(width, 16) },
            ]}
          >
            ${activePlan.price}
          </Text>
        </View>
        <Button
          label={`Pay $${activePlan.price} & start monitoring`}
          variant="primary"
          onPress={handlePay}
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
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingBottom: 6,
  },
  headerCopy: {
    flex: 1,
    paddingTop: 4,
    gap: 4,
  },
  headerTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  headerSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    lineHeight: 18,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
    gap: 8,
  },
  sectionTitle: {
    marginTop: 2,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  preferenceRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F6',
  },
  preferenceIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    flexShrink: 0,
  },
  preferenceCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  preferenceLabel: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  preferenceValue: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subscriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subscriptionCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  subscriptionTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subscriptionDescription: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  subscriptionPrice: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    flexShrink: 0,
  },
  nextStepsCard: {
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    gap: 10,
    marginBottom: 0,
  },
  nextStepsTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  nextStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  nextStepBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCE6FF',
    flexShrink: 0,
    marginTop: 1,
  },
  nextStepBadgeText: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  nextStepText: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#6D7482',
    lineHeight: 18,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E8ECF5',
    backgroundColor: '#fff',
    gap: 8,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  totalValue: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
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
