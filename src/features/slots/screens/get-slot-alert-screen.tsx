import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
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
import { toast } from '@/components/ui/toast';
import { AppointmentTimingIcon } from '@/features/onboarding/components/appointment-timing-icon';
import { APPOINTMENT_TIMING_OPTIONS } from '@/features/onboarding/constants/appointmentCities';
import {
  resolveSlotAlertFlowFooterTopPadding,
  resolveSlotAlertFlowScrollPadding,
  scaleSlotAlertFlowSize,
} from '@/features/slots/constants/slotAlertFlow';
import { resolveSlotsHorizontalPadding } from '@/features/slots/constants/slotsLayout';
import { useSlotAlertFlowStore } from '@/features/slots/store/slotAlertFlowStore';

import SlotAlertHeroIcon from '../../../../assets/slots/slot-alert-hero.svg';

const TIMING_GRID_GAP = 10;

export function GetSlotAlertScreen() {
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
  const setPreferredTiming = useSlotAlertFlowStore(
    (state) => state.setPreferredTiming,
  );
  const setEmailAlerts = useSlotAlertFlowStore((state) => state.setEmailAlerts);
  const setPushAlerts = useSlotAlertFlowStore((state) => state.setPushAlerts);
  const clearFlow = useSlotAlertFlowStore((state) => state.clearFlow);

  const contentWidth = width - horizontalPadding * 2;
  const timingCardWidth = Math.floor((contentWidth - TIMING_GRID_GAP) / 2);
  const heroWidth = Math.min(contentWidth, scaleSlotAlertFlowSize(width, 168));
  const heroHeight = Math.round((heroWidth / 144) * 99);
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
          <Text style={styles.missingTitle}>Alert setup unavailable</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleBack = () => {
    clearFlow();
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FocusStatusBar style="dark" />

      <View style={[styles.topBar, { paddingHorizontal: horizontalPadding }]}>
        <BackButton onPress={handleBack} className="mb-0" />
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
          <SlotAlertHeroIcon
            width={heroWidth}
            height={heroHeight}
            accessibilityLabel="Slot alert notification"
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
          Get Instant Slot Alert
        </Text>
        <Text
          style={[
            styles.subtitle,
            { fontSize: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          No appointments available right now. We&apos;ll notify you as soon as
          a slot opens.
        </Text>

        <Text
          style={[
            styles.sectionTitle,
            { fontSize: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          Selected VFS Center
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => toast.info('VFS center selection coming soon.')}
          style={[
            styles.vfsCenterCard,
            { padding: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          <View
            style={[
              styles.vfsCenterIconWrap,
              {
                width: scaleSlotAlertFlowSize(width, 36),
                height: scaleSlotAlertFlowSize(width, 36),
                borderRadius: scaleSlotAlertFlowSize(width, 10),
              },
            ]}
          >
            <Ionicons name="location-outline" size={18} color="#386EFF" />
          </View>
          <View style={styles.vfsCenterCopy}>
            <Text
              style={[
                styles.vfsCenterTitle,
                { fontSize: scaleSlotAlertFlowSize(width, 14) },
              ]}
              numberOfLines={1}
            >
              {context.vfsCenterTitle}
            </Text>
            <Text
              style={[
                styles.vfsCenterSubtitle,
                { fontSize: scaleSlotAlertFlowSize(width, 12) },
              ]}
              numberOfLines={1}
            >
              {context.vfsCenterSubtitle}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#8c95ac" />
        </Pressable>

        <Text
          style={[
            styles.sectionTitle,
            { fontSize: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          Preferred Appointment timing
        </Text>
        <View style={[styles.timingGrid, { gap: TIMING_GRID_GAP }]}>
          {APPOINTMENT_TIMING_OPTIONS.map((option) => {
            const selected = preferredTiming === option.key;

            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                onPress={() => setPreferredTiming(option.key)}
                style={[
                  styles.timingCard,
                  {
                    width: timingCardWidth,
                    paddingHorizontal: scaleSlotAlertFlowSize(width, 12),
                    paddingVertical: scaleSlotAlertFlowSize(width, 12),
                    minHeight: scaleSlotAlertFlowSize(width, 56),
                  },
                  selected && styles.timingCardSelected,
                ]}
              >
                <AppointmentTimingIcon
                  timing={option.key}
                  size={scaleSlotAlertFlowSize(width, 24)}
                />
                <Text
                  style={[
                    styles.timingLabel,
                    isCompactLayout && styles.timingLabelCompact,
                    selected && styles.timingLabelSelected,
                    { fontSize: scaleSlotAlertFlowSize(width, 14) },
                  ]}
                  numberOfLines={1}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text
          style={[
            styles.sectionTitle,
            { fontSize: scaleSlotAlertFlowSize(width, 14) },
          ]}
        >
          Receive Alerts via
        </Text>
        <View style={styles.alertMethodsCard}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: emailAlerts }}
            onPress={() => setEmailAlerts(!emailAlerts)}
            style={[
              styles.alertMethodRow,
              { paddingVertical: scaleSlotAlertFlowSize(width, 14) },
            ]}
          >
            <View style={styles.alertMethodLeft}>
              <View
                style={[
                  styles.alertMethodIcon,
                  {
                    width: scaleSlotAlertFlowSize(width, 32),
                    height: scaleSlotAlertFlowSize(width, 32),
                    borderRadius: scaleSlotAlertFlowSize(width, 16),
                  },
                ]}
              >
                <Ionicons name="mail-outline" size={16} color="#386EFF" />
              </View>
              <Text
                style={[
                  styles.alertMethodLabel,
                  { fontSize: scaleSlotAlertFlowSize(width, 14) },
                ]}
              >
                Email
              </Text>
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
            onPress={() => setPushAlerts(!pushAlerts)}
            style={[
              styles.alertMethodRow,
              { paddingVertical: scaleSlotAlertFlowSize(width, 14) },
            ]}
          >
            <View style={styles.alertMethodLeft}>
              <View
                style={[
                  styles.alertMethodIcon,
                  {
                    width: scaleSlotAlertFlowSize(width, 32),
                    height: scaleSlotAlertFlowSize(width, 32),
                    borderRadius: scaleSlotAlertFlowSize(width, 16),
                  },
                ]}
              >
                <Ionicons
                  name="notifications-outline"
                  size={16}
                  color="#386EFF"
                />
              </View>
              <Text
                style={[
                  styles.alertMethodLabel,
                  { fontSize: scaleSlotAlertFlowSize(width, 14) },
                ]}
              >
                Push Notification
              </Text>
            </View>
            <View
              style={[styles.checkbox, pushAlerts && styles.checkboxChecked]}
            >
              {pushAlerts ? (
                <Ionicons name="checkmark" size={14} color="#fff" />
              ) : null}
            </View>
          </Pressable>
        </View>

        <View
          style={[
            styles.privacyBanner,
            {
              padding: scaleSlotAlertFlowSize(width, 12),
              gap: scaleSlotAlertFlowSize(width, 8),
            },
          ]}
        >
          <ShieldCheck
            color="#1f9d55"
            size={scaleSlotAlertFlowSize(width, 18)}
          />
          <Text
            style={[
              styles.privacyBannerText,
              { fontSize: scaleSlotAlertFlowSize(width, 12) },
            ]}
          >
            Will never share your details. Used only for the appointment alert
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
          disabled={!emailAlerts && !pushAlerts}
          onPress={() => router.push('/slots/activate-slot-monitoring')}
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
  },
  titleCompact: {
    lineHeight: 28,
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    lineHeight: 20,
  },
  sectionTitle: {
    marginBottom: 10,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  vfsCenterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  vfsCenterIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    flexShrink: 0,
  },
  vfsCenterCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  vfsCenterTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  vfsCenterSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  timingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  timingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
  },
  timingCardSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  timingLabel: {
    flex: 1,
    flexShrink: 1,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  timingLabelCompact: {
    fontSize: 12,
  },
  timingLabelSelected: {
    color: '#fff',
  },
  alertMethodsCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    marginBottom: 12,
    overflow: 'hidden',
  },
  alertMethodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  alertMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  alertMethodIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    flexShrink: 0,
  },
  alertMethodLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D5DBE8',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkboxChecked: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  alertMethodDivider: {
    height: 1,
    backgroundColor: '#EEF1F6',
    marginHorizontal: 14,
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    marginBottom: 0,
  },
  privacyBannerText: {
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
