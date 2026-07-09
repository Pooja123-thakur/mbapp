import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { AppointmentTimingIcon } from '@/features/onboarding/components/appointment-timing-icon';
import {
  APPOINTMENT_TIMING_OPTIONS,
  type AppointmentCity,
  type AppointmentTiming,
} from '@/features/onboarding/constants/appointmentCities';

import SlotAlertHeroIcon from '../../../../assets/slots/slot-alert-hero.svg';
import SlotMonitoringHeroIcon from '../../../../assets/slots/slot-monitoring-hero.svg';

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.92;
const HORIZONTAL_GUTTER = 20;
const TIMING_GRID_GAP = 10;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function scaleFlowSize(screenWidth: number, size: number) {
  const scaled = (screenWidth / 375) * size;
  return Math.round(clamp(scaled, size * 0.9, size * 1.08));
}

type ServiceOption = 'find-slot' | 'slot-alerts';

type MonitoringPlanId = '1-month' | '2-months' | '3-months';

type FlowStep =
  | 'service-options'
  | 'find-slot-details'
  | 'slot-alert-setup'
  | 'activate-monitoring'
  | 'success';

const MONITORING_PLANS: {
  id: MonitoringPlanId;
  label: string;
  price: number;
  popular?: boolean;
}[] = [
  { id: '1-month', label: '1 month', price: 9, popular: true },
  { id: '2-months', label: '2 months', price: 15 },
  { id: '3-months', label: '3 months', price: 20 },
];

type NoSlotsAvailableFlowProps = {
  visible: boolean;
  city: AppointmentCity | null;
  onClose: () => void;
  onFindSlotContinue: () => void;
  onExploreAfterSuccess: () => void;
};

function CloseButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close"
      onPress={onPress}
      style={styles.closeButton}
    >
      <Ionicons name="close" size={20} color="#8c95ac" />
    </Pressable>
  );
}

function RadioIndicator({
  selected,
  color = '#386EFF',
  inline = false,
}: {
  selected: boolean;
  color?: string;
  inline?: boolean;
}) {
  return (
    <View
      style={[
        inline ? styles.radioOuterInline : styles.radioOuter,
        selected && { borderColor: color },
      ]}
    >
      {selected ? (
        <View style={[styles.radioInner, { backgroundColor: color }]} />
      ) : null}
    </View>
  );
}

function FeatureRow({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.featureRow}>
      <View style={[styles.featureIconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.featureCopy}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryIconWrap}>
        <Ionicons name={icon} size={16} color="#386EFF" />
      </View>
      <View style={styles.summaryCopy}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
      </View>
    </View>
  );
}

function formatTimingLabel(timing: AppointmentTiming): string {
  if (timing === 'morning') {
    return 'Morning (Before 12 pm)';
  }

  if (timing === 'afternoon') {
    return 'Afternoon (After 12 pm)';
  }

  return 'Anytime';
}

function formatAlertChannels(email: boolean, push: boolean): string {
  const channels: string[] = [];
  if (email) {
    channels.push('Email');
  }
  if (push) {
    channels.push('Push Notification');
  }

  return channels.length > 0 ? channels.join(', ') : '—';
}

function formatStartedAt(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  const minuteLabel = minutes.toString().padStart(2, '0');
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}, ${hour12}:${minuteLabel}${ampm}`;
}

export function NoSlotsAvailableFlow({
  visible,
  city,
  onClose,
  onFindSlotContinue,
  onExploreAfterSuccess,
}: NoSlotsAvailableFlowProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const screen = Dimensions.get('screen');
  const insets = useSafeAreaInsets();

  const overlayWidth = Math.max(winW, screen.width);
  const overlayHeight = Math.max(winH, screen.height);
  const sheetHeight = Math.round(overlayHeight * SHEET_HEIGHT_RATIO);
  const footerSafePadding = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? 12 : 8,
  );

  const [step, setStep] = useState<FlowStep>('service-options');
  const [selectedService, setSelectedService] =
    useState<ServiceOption>('find-slot');
  const [preferredTiming, setPreferredTiming] =
    useState<AppointmentTiming>('morning');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<MonitoringPlanId>('1-month');
  const [startedAt] = useState(() => new Date());

  const cityLabel = city?.name ?? 'Bangalore';
  const vfsCenterLabel = `${cityLabel} VFS Center`;
  const contentWidth = overlayWidth - HORIZONTAL_GUTTER * 2;
  const timingCardWidth = Math.floor((contentWidth - TIMING_GRID_GAP) / 2);
  const slotAlertHeroWidth = Math.min(
    contentWidth,
    scaleFlowSize(overlayWidth, 168),
  );
  const slotAlertHeroHeight = Math.round((slotAlertHeroWidth / 144) * 99);
  const slotMonitoringHeroSize = scaleFlowSize(overlayWidth, 93);
  const isCompactLayout = overlayWidth < 360;

  const activePlan = useMemo(
    () =>
      MONITORING_PLANS.find((plan) => plan.id === selectedPlan) ??
      MONITORING_PLANS[0],
    [selectedPlan],
  );

  useEffect(() => {
    if (!visible) {
      return;
    }

    setStep('service-options');
    setSelectedService('find-slot');
    setPreferredTiming('morning');
    setEmailAlerts(true);
    setPushAlerts(true);
    setSelectedPlan('1-month');
  }, [visible, city?.id]);

  const handleClose = () => {
    onClose();
  };

  const renderServiceOptions = () => (
    <>
      <View style={styles.heroIconWrap}>
        <View style={styles.heroIconCircle}>
          <Ionicons name="calendar-outline" size={28} color="#386EFF" />
          <View style={styles.heroIconBadge}>
            <Ionicons name="add" size={10} color="#386EFF" />
          </View>
        </View>
      </View>

      <Text style={styles.title}>No slots available in {cityLabel}</Text>
      <Text style={styles.subtitle}>
        No appointments available right now. We&apos;ll notify you as soon as a
        slot opens.
      </Text>

      <View
        style={[
          styles.optionCard,
          selectedService === 'find-slot' && styles.optionCardSelectedBlue,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => setSelectedService('find-slot')}
        >
          <RadioIndicator selected={selectedService === 'find-slot'} />
          <View style={styles.optionIconWrap}>
            <Ionicons name="search-outline" size={24} color="#386EFF" />
          </View>
          <View style={styles.optionCopy}>
            <Text style={styles.optionTitle}>Find a Slot For Me</Text>
            <Text style={styles.optionSubtitle}>
              Our team searches and books the earliest available slot.
            </Text>
          </View>
        </Pressable>
        <Button
          label="Start Slot Search"
          variant="primary"
          size="md"
          className="mt-3"
          onPress={() => setStep('find-slot-details')}
        />
      </View>

      <View
        style={[
          styles.optionCard,
          selectedService === 'slot-alerts' && styles.optionCardSelectedGreen,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => setSelectedService('slot-alerts')}
        >
          <RadioIndicator
            selected={selectedService === 'slot-alerts'}
            color="#1f9d55"
          />
          <View style={[styles.optionIconWrap, { backgroundColor: '#e8f7ee' }]}>
            <Ionicons name="notifications-outline" size={24} color="#1f9d55" />
          </View>
          <View style={styles.optionCopy}>
            <Text style={styles.optionTitle}>Get Slot Alerts</Text>
            <Text style={styles.optionSubtitle}>
              Get notified instantly when a slot becomes available.
            </Text>
          </View>
        </Pressable>
        <Button
          label="Get Alert"
          size="md"
          className="mt-3 bg-[#1f9d55] active:bg-[#188a49]"
          onPress={() => setStep('slot-alert-setup')}
        />
      </View>
    </>
  );

  const renderFindSlotDetails = () => (
    <>
      <Text style={styles.title}>Find a Slot for Me</Text>

      <View style={styles.magnifierHero}>
        <Ionicons name="search" size={56} color="#386EFF" />
      </View>

      <Text style={styles.sectionHeading}>Appointment Search Service</Text>
      <Text style={[styles.subtitle, styles.centeredSubtitle]}>
        Our team will actively search for an available appointment for you.
      </Text>

      <View style={styles.featureCard}>
        <FeatureRow
          icon="calendar-outline"
          iconBg="#e8f0ff"
          iconColor="#386EFF"
          title="Search Duration"
          subtitle="Up to 10 days"
        />
        <View style={styles.featureDivider} />
        <FeatureRow
          icon="mail-outline"
          iconBg="#fff3e6"
          iconColor="#e67e22"
          title="Update Visa Email or SMS"
          subtitle="We’ll keep you updated in real time"
        />
        <View style={styles.featureDivider} />
        <FeatureRow
          icon="shield-checkmark-outline"
          iconBg="#e8f7ee"
          iconColor="#1f9d55"
          title="Full Refund Guarantee"
          subtitle="100% refund if no appointment is secured"
        />
      </View>

      <Button
        label="Continue"
        variant="primary"
        onPress={() => {
          handleClose();
          onFindSlotContinue();
        }}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => setStep('service-options')}
        style={styles.textLinkButton}
      >
        <Text style={styles.textLink}>Go Back</Text>
      </Pressable>
    </>
  );

  const renderSlotAlertSetup = () => (
    <>
      <View style={styles.heroIconWrap}>
        <SlotAlertHeroIcon
          width={slotAlertHeroWidth}
          height={slotAlertHeroHeight}
          accessibilityLabel="Slot alert notification"
        />
      </View>

      <View style={styles.locationBadge}>
        <Text style={styles.locationBadgeText}>{vfsCenterLabel}</Text>
      </View>

      <Text style={[styles.title, isCompactLayout && styles.titleCompact]}>
        Get Instant Slot Alert
      </Text>
      <Text style={[styles.subtitle, styles.centeredSubtitle]}>
        No appointments available right now. We&apos;ll notify you as soon as a
        slot opens.
      </Text>

      <Text style={styles.sectionTitle}>Preferred Appointment timing</Text>
      <View style={[styles.timingGrid, { gap: TIMING_GRID_GAP }]}>
        {APPOINTMENT_TIMING_OPTIONS.map((option) => {
          const selected = preferredTiming === option.key;
          const isFullWidth = option.key === 'anytime';

          return (
            <Pressable
              key={option.key}
              accessibilityRole="button"
              onPress={() => setPreferredTiming(option.key)}
              style={[
                styles.timingCard,
                {
                  width: isFullWidth ? contentWidth : timingCardWidth,
                },
                selected && styles.timingCardSelected,
              ]}
            >
              <AppointmentTimingIcon
                timing={option.key}
                size={scaleFlowSize(overlayWidth, 28)}
              />
              <Text
                style={[
                  styles.timingLabel,
                  isCompactLayout && styles.timingLabelCompact,
                  selected && styles.timingLabelSelected,
                ]}
                numberOfLines={2}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Receive Alerts via</Text>
      <View style={styles.alertMethodsCard}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: emailAlerts }}
          onPress={() => setEmailAlerts((current) => !current)}
          style={styles.alertMethodRow}
        >
          <View style={styles.alertMethodLeft}>
            <View style={styles.alertMethodIcon}>
              <Ionicons name="mail-outline" size={16} color="#386EFF" />
            </View>
            <Text style={styles.alertMethodLabel}>Email</Text>
          </View>
          <View
            style={[styles.checkbox, emailAlerts && styles.checkboxChecked]}
          >
            {emailAlerts ? (
              <Ionicons name="checkmark" size={14} color="#fff" />
            ) : null}
          </View>
        </Pressable>

        <View style={styles.alertMethodDivider} />

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: pushAlerts }}
          onPress={() => setPushAlerts((current) => !current)}
          style={styles.alertMethodRow}
        >
          <View style={styles.alertMethodLeft}>
            <View style={styles.alertMethodIcon}>
              <Ionicons
                name="notifications-outline"
                size={16}
                color="#386EFF"
              />
            </View>
            <Text style={styles.alertMethodLabel}>Push Notification</Text>
          </View>
          <View style={[styles.checkbox, pushAlerts && styles.checkboxChecked]}>
            {pushAlerts ? (
              <Ionicons name="checkmark" size={14} color="#fff" />
            ) : null}
          </View>
        </Pressable>
      </View>

      <Text style={styles.privacyNote}>
        We will never share your details. Used only for appointment alerts.
      </Text>

      <Button
        label="Continue"
        variant="primary"
        disabled={!emailAlerts && !pushAlerts}
        onPress={() => setStep('activate-monitoring')}
      />
    </>
  );

  const renderActivateMonitoring = () => (
    <>
      <View style={styles.heroIconWrap}>
        <SlotMonitoringHeroIcon
          width={slotMonitoringHeroSize}
          height={slotMonitoringHeroSize}
          accessibilityLabel="Slot monitoring active"
        />
      </View>

      <View style={styles.locationBadge}>
        <Text style={styles.locationBadgeText}>{vfsCenterLabel}</Text>
      </View>

      <Text style={[styles.title, isCompactLayout && styles.titleCompact]}>
        Activate Slot Monitoring
      </Text>

      <View style={styles.preferenceSummaryCard}>
        <SummaryRow
          icon="time-outline"
          label="Preferred Time"
          value={formatTimingLabel(preferredTiming)}
        />
        <View style={styles.summaryDivider} />
        <SummaryRow
          icon="notifications-outline"
          label="Alert on"
          value={formatAlertChannels(emailAlerts, pushAlerts)}
        />
      </View>

      <Text style={[styles.sectionTitle, styles.planSectionTitle]}>
        Choose Plan
      </Text>
      <View style={styles.planList}>
        {MONITORING_PLANS.map((plan) => {
          const selected = selectedPlan === plan.id;

          return (
            <Pressable
              key={plan.id}
              accessibilityRole="button"
              onPress={() => setSelectedPlan(plan.id)}
              style={[
                styles.planCard,
                plan.popular && styles.planCardWithBadge,
                selected && styles.planCardSelected,
              ]}
            >
              {plan.popular ? (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>Most Popular</Text>
                </View>
              ) : null}
              <RadioIndicator inline selected={selected} />
              <Text style={styles.planLabel} numberOfLines={1}>
                {plan.label}
              </Text>
              <Text style={styles.planPrice}>${plan.price}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.infoBanner}>
        <Ionicons name="megaphone-outline" size={16} color="#386EFF" />
        <Text style={styles.infoBannerText}>
          Monitoring starts immediately after payment.
        </Text>
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>${activePlan.price}</Text>
      </View>

      <Button
        label={`Pay $${activePlan.price} & start monitoring`}
        variant="primary"
        onPress={() => setStep('success')}
      />
      <Pressable
        accessibilityRole="button"
        onPress={handleClose}
        style={styles.textLinkButton}
      >
        <Text style={styles.textLink}>May be later</Text>
      </Pressable>
    </>
  );

  const renderSuccess = () => (
    <>
      <View style={styles.successIconWrap}>
        <Ionicons name="checkmark" size={36} color="#fff" />
      </View>

      <Text style={[styles.title, styles.centeredTitle]}>
        You&apos;re All Set!
      </Text>
      <Text style={[styles.subtitle, styles.centeredSubtitle]}>
        We&apos;ve started slot monitoring for {vfsCenterLabel}.
      </Text>

      <View style={styles.successSummaryCard}>
        <SummaryRow
          icon="location-outline"
          label="Monitoring center"
          value={vfsCenterLabel}
        />
        <View style={styles.summaryDivider} />
        <SummaryRow
          icon="time-outline"
          label="Preferred Time"
          value={formatTimingLabel(preferredTiming)}
        />
        <View style={styles.summaryDivider} />
        <SummaryRow
          icon="notifications-outline"
          label="Alert on"
          value={formatAlertChannels(emailAlerts, pushAlerts)}
        />
        <View style={styles.summaryDivider} />
        <SummaryRow
          icon="calendar-outline"
          label="Plan"
          value={activePlan.label}
        />
        <View style={styles.summaryDivider} />
        <SummaryRow
          icon="time-outline"
          label="Started At"
          value={formatStartedAt(startedAt)}
        />
      </View>

      <Button
        label="Back to explore"
        variant="primary"
        onPress={() => {
          handleClose();
          onExploreAfterSuccess();
        }}
      />
    </>
  );

  const renderStep = () => {
    switch (step) {
      case 'service-options':
        return renderServiceOptions();
      case 'find-slot-details':
        return renderFindSlotDetails();
      case 'slot-alert-setup':
        return renderSlotAlertSetup();
      case 'activate-monitoring':
        return renderActivateMonitoring();
      case 'success':
        return renderSuccess();
      default:
        return null;
    }
  };

  if (!city) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      {...(Platform.OS === 'android' ? { statusBarTranslucent: true } : {})}
      {...(Platform.OS === 'ios'
        ? { presentationStyle: 'overFullScreen' as const }
        : {})}
    >
      <View
        style={[
          styles.modalRoot,
          { width: overlayWidth, minHeight: overlayHeight },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close no slots flow"
          style={StyleSheet.absoluteFillObject}
          onPress={handleClose}
        />

        <Animated.View
          entering={SlideInDown.duration(280)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheetDock,
            { width: overlayWidth, height: sheetHeight },
          ]}
        >
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.sheetBody,
              {
                flexGrow: 1,
                paddingHorizontal: HORIZONTAL_GUTTER,
                paddingBottom: footerSafePadding + 24,
              },
            ]}
          >
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }} />
              <CloseButton onPress={handleClose} />
            </View>

            {renderStep()}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheetDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    overflow: 'hidden',
  },
  sheetBody: {
    paddingTop: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#f3f5f9',
  },
  heroIconWrap: {
    alignItems: 'center',
    marginBottom: 16,
  },
  heroIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fde8ec',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIconBadge: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  magnifierHero: {
    alignSelf: 'center',
    marginVertical: 20,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: 20,
    lineHeight: 28,
  },
  centeredTitle: {
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#8c95ac',
  },
  centeredSubtitle: {
    textAlign: 'center',
  },
  sectionHeading: {
    marginTop: 4,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 12,
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  optionCard: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 18,
    backgroundColor: '#fff',
    padding: 16,
    position: 'relative',
  },
  optionCardSelectedBlue: {
    borderColor: '#386EFF',
    backgroundColor: '#f8faff',
  },
  optionCardSelectedGreen: {
    borderColor: '#1f9d55',
    backgroundColor: '#f4fbf6',
  },
  radioOuter: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d5dced',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterInline: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d5dced',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  optionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  optionCopy: {
    paddingRight: 28,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  optionSubtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#8c95ac',
  },
  featureCard: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 18,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  featureIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCopy: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  featureSubtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
    color: '#8c95ac',
  },
  featureDivider: {
    height: 1,
    backgroundColor: '#eef1f7',
  },
  locationBadge: {
    alignSelf: 'center',
    marginBottom: 10,
    borderRadius: 999,
    backgroundColor: '#fff8e7',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  locationBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#d48806',
  },
  timingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  timingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 56,
  },
  timingCardSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  timingLabel: {
    flex: 1,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  timingLabelCompact: {
    fontSize: 13,
    lineHeight: 18,
  },
  timingLabelSelected: {
    color: '#fff',
  },
  alertMethodsCard: {
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    overflow: 'hidden',
  },
  alertMethodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  alertMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  alertMethodIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertMethodLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  alertMethodDivider: {
    height: 1,
    backgroundColor: '#eef1f7',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#d5dced',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  privacyNote: {
    marginTop: 10,
    marginBottom: 16,
    fontSize: 11,
    lineHeight: 16,
    color: '#b8c2d9',
    textAlign: 'center',
  },
  preferenceSummaryCard: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
  },
  summaryIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCopy: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#8c95ac',
  },
  summaryValue: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#eef1f7',
  },
  planSectionTitle: {
    marginBottom: 14,
  },
  planList: {
    gap: 12,
  },
  planCard: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    overflow: 'visible',
  },
  planCardWithBadge: {
    marginTop: 8,
  },
  planCardSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#f8faff',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 14,
    borderRadius: 999,
    backgroundColor: '#e8f7ee',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1f9d55',
  },
  planLabel: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  planPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
    flexShrink: 0,
    marginLeft: 4,
  },
  infoBanner: {
    marginTop: 6,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    backgroundColor: '#eef3ff',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#386EFF',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  textLinkButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  textLink: {
    fontSize: 15,
    fontWeight: '600',
    color: '#386EFF',
  },
  successIconWrap: {
    alignSelf: 'center',
    marginBottom: 16,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1f9d55',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successSummaryCard: {
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
});
