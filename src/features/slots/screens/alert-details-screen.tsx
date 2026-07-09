import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { FocusStatusBar } from '@/components/ui/focus-status-bar';
import { AlertDetailStatsRow } from '@/features/slots/components/alert-detail-stats-row';
import { SlotCountryFlag } from '@/features/slots/components/slot-country-flag';
import { getAlertSlotById } from '@/features/slots/constants/appointmentSlotsData';
import {
  resolveSlotsHorizontalPadding,
  resolveSlotsScrollBottomPadding,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';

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
  const iconWrapSize = scaleSlotsSize(width, 36);
  const iconSize = scaleSlotsSize(width, 18);

  return (
    <View style={[styles.preferenceRow, !isLast && styles.preferenceRowBorder]}>
      <View
        style={[
          styles.preferenceIconWrap,
          {
            width: iconWrapSize,
            height: iconWrapSize,
            borderRadius: scaleSlotsSize(width, 10),
          },
        ]}
      >
        <Icon color="#386EFF" size={iconSize} strokeWidth={2} />
      </View>
      <View style={styles.preferenceCopy}>
        <Text
          style={[
            styles.preferenceLabel,
            { fontSize: scaleSlotsSize(width, 12) },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.preferenceValue,
            { fontSize: scaleSlotsSize(width, 13) },
          ]}
          numberOfLines={2}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

export function AlertDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const alert = getAlertSlotById(typeof id === 'string' ? id : '');
  const scrollBottomPadding =
    resolveSlotsScrollBottomPadding(width, insets.bottom) +
    scaleSlotsSize(width, 8);

  if (!alert) {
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
          <Text style={styles.missingTitle}>Alert not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const flagSize = scaleSlotsSize(width, 48);
  const cardPadding = scaleSlotsSize(width, 14);
  const iconWrapSize = scaleSlotsSize(width, 40);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FocusStatusBar style="dark" />

      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <BackButton onPress={() => router.back()} className="mb-0" />
        <Text
          style={[styles.headerTitle, { fontSize: scaleSlotsSize(width, 16) }]}
        >
          Alert Details
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: scrollBottomPadding,
          },
        ]}
      >
        <View
          style={[styles.card, styles.cardShadow, { padding: cardPadding }]}
        >
          <View style={styles.visaHeader}>
            <SlotCountryFlag alpha2={alert.alpha2} size={flagSize} />
            <View style={styles.visaCopy}>
              <Text
                style={[
                  styles.visaTitle,
                  { fontSize: scaleSlotsSize(width, 16) },
                ]}
                numberOfLines={1}
              >
                {alert.countryName} visa
              </Text>
              <View style={styles.visaCategoryBadge}>
                <Text
                  style={[
                    styles.visaCategoryText,
                    { fontSize: scaleSlotsSize(width, 10) },
                  ]}
                >
                  {alert.visaCategoryLabel}
                </Text>
              </View>
              <Text
                style={[
                  styles.visaCenterText,
                  {
                    fontSize: scaleSlotsSize(width, 12),
                    marginTop: scaleSlotsSize(width, 6),
                  },
                ]}
                numberOfLines={2}
              >
                Visa Center : {alert.visaCenter}
              </Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{alert.statusLabel}</Text>
            </View>
          </View>
        </View>

        <AlertDetailStatsRow
          startedOnLabel={alert.startedOnLabel}
          expiresOnLabel={alert.expiresOnLabel}
          monitoringLabel={alert.monitoringLabel}
        />

        <Text
          style={[styles.sectionTitle, { fontSize: scaleSlotsSize(width, 15) }]}
        >
          Monitoring Preferences
        </Text>

        <View
          style={[
            styles.card,
            styles.cardShadow,
            { paddingHorizontal: cardPadding },
          ]}
        >
          <PreferenceRow
            Icon={MapPinPlus}
            label="Visa Center"
            value={alert.monitoringCountryName}
            width={width}
          />
          <PreferenceRow
            Icon={Clock3}
            label="Preferred Time"
            value={alert.preferredTimeLabel}
            width={width}
          />
          <PreferenceRow
            Icon={BellRing}
            label="Notify Via"
            value={alert.notifyViaLabel}
            width={width}
            isLast
          />
        </View>

        <Text
          style={[styles.sectionTitle, { fontSize: scaleSlotsSize(width, 15) }]}
        >
          Subscription Plan
        </Text>

        <View
          style={[styles.card, styles.cardShadow, { padding: cardPadding }]}
        >
          <View style={styles.subscriptionRow}>
            <View
              style={[
                styles.preferenceIconWrap,
                {
                  width: iconWrapSize,
                  height: iconWrapSize,
                  borderRadius: scaleSlotsSize(width, 10),
                },
              ]}
            >
              <CalendarPlus
                color="#386EFF"
                size={scaleSlotsSize(width, 20)}
                strokeWidth={2}
              />
            </View>
            <View style={styles.subscriptionCopy}>
              <Text
                style={[
                  styles.subscriptionTitle,
                  { fontSize: scaleSlotsSize(width, 14) },
                ]}
              >
                {alert.subscriptionPlanLabel}
              </Text>
              <Text
                style={[
                  styles.subscriptionDescription,
                  { fontSize: scaleSlotsSize(width, 12) },
                ]}
              >
                {alert.subscriptionPlanDescription}
              </Text>
            </View>
            <Text
              style={[
                styles.subscriptionPrice,
                { fontSize: scaleSlotsSize(width, 16) },
              ]}
            >
              {alert.subscriptionPriceLabel}
            </Text>
          </View>
        </View>
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingTop: 8,
    gap: 14,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
  },
  cardShadow: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  visaHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  visaCopy: {
    flex: 1,
    minWidth: 0,
  },
  visaTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  visaCategoryBadge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    borderRadius: 999,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  visaCategoryText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  visaCenterText: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  statusBadge: {
    borderRadius: 12,
    backgroundColor: '#E8F7EE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 0,
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1f9d55',
  },
  sectionTitle: {
    marginTop: 2,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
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
