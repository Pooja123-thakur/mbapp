import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CalendarDays,
  ClipboardList,
  Copy,
  Download,
  FileCheck,
  Headphones,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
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
import { FocusStatusBar } from '@/components/ui/focus-status-bar';
import { toast } from '@/components/ui/toast';
import { BookingProgressStepper } from '@/features/slots/components/booking-progress-stepper';
import { SlotCountryFlag } from '@/features/slots/components/slot-country-flag';
import { getBookingSlotById } from '@/features/slots/constants/appointmentSlotsData';
import {
  resolveSlotsHorizontalPadding,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';

type DetailRowProps = {
  icon: ReactNode;
  label: string;
  value: string;
  width: number;
  isLast?: boolean;
};

function DetailRow({
  icon,
  label,
  value,
  width,
  isLast = false,
}: DetailRowProps) {
  return (
    <View style={[styles.detailRow, !isLast && styles.detailRowBorder]}>
      <View
        style={[
          styles.detailIconWrap,
          {
            width: scaleSlotsSize(width, 36),
            height: scaleSlotsSize(width, 36),
            borderRadius: scaleSlotsSize(width, 10),
          },
        ]}
      >
        {icon}
      </View>
      <Text
        style={[styles.detailLabel, { fontSize: scaleSlotsSize(width, 13) }]}
      >
        {label}
      </Text>
      <Text
        style={[styles.detailValue, { fontSize: scaleSlotsSize(width, 13) }]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

export function BookingDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const booking = getBookingSlotById(typeof id === 'string' ? id : '');

  if (!booking) {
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
          <Text style={styles.missingTitle}>Booking not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const iconSize = scaleSlotsSize(width, 18);
  const listFlagSize = scaleSlotsSize(width, 36);
  const footerBottomPad = Math.max(insets.bottom, 12);

  const handleCopyBookingId = () => {
    toast.success('Booking ID copied');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FocusStatusBar style="dark" />

      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <BackButton onPress={() => router.back()} className="mb-0" />
        <Text
          style={[styles.headerTitle, { fontSize: scaleSlotsSize(width, 16) }]}
        >
          Booking Details
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: scaleSlotsSize(width, 100) + footerBottomPad,
          },
        ]}
      >
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroTitleBlock}>
              <Text
                style={[
                  styles.visaTitle,
                  { fontSize: scaleSlotsSize(width, 24) },
                ]}
              >
                {booking.countryName} visa
              </Text>
              <View style={styles.visaCategoryBadge}>
                <Text
                  style={[
                    styles.visaCategoryText,
                    { fontSize: scaleSlotsSize(width, 11) },
                  ]}
                >
                  {booking.visaCategoryLabel}
                </Text>
              </View>
            </View>

            <View style={styles.bookingIdBlock}>
              <Text
                style={[
                  styles.bookingIdLabel,
                  { fontSize: scaleSlotsSize(width, 11) },
                ]}
              >
                Booking ID:{' '}
                <Text style={styles.bookingIdValue}>{booking.bookingId}</Text>
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copy booking ID"
                onPress={handleCopyBookingId}
                hitSlop={8}
                style={styles.copyButton}
              >
                <Copy
                  color="#8c95ac"
                  size={scaleSlotsSize(width, 14)}
                  strokeWidth={2}
                />
              </Pressable>
            </View>
          </View>

          <BookingProgressStepper currentStep={booking.currentStep} />
        </View>

        <View style={styles.card}>
          <Text
            style={[styles.cardTitle, { fontSize: scaleSlotsSize(width, 16) }]}
          >
            Bookings Details
          </Text>

          <DetailRow
            width={width}
            label="Visa Country"
            value={booking.countryName}
            icon={
              <SlotCountryFlag alpha2={booking.alpha2} size={listFlagSize} />
            }
          />
          <DetailRow
            width={width}
            label="Visa type"
            value={booking.visaTypeLabel}
            icon={<FileCheck color="#386EFF" size={iconSize} strokeWidth={2} />}
          />
          <DetailRow
            width={width}
            label="Visa Center"
            value={booking.visaCenter}
            icon={
              <ClipboardList color="#386EFF" size={iconSize} strokeWidth={2} />
            }
          />
          <DetailRow
            width={width}
            label="Travel Dates"
            value={booking.travelDatesLabel}
            icon={
              <CalendarDays color="#386EFF" size={iconSize} strokeWidth={2} />
            }
            isLast
          />
        </View>

        <View style={styles.card}>
          <Text
            style={[styles.cardTitle, { fontSize: scaleSlotsSize(width, 16) }]}
          >
            Selected Services
          </Text>
          {booking.selectedServices.map((service, index) => (
            <View
              key={service.id}
              style={[
                styles.serviceRow,
                index < booking.selectedServices.length - 1 &&
                  styles.detailRowBorder,
              ]}
            >
              <View
                style={[
                  styles.detailIconWrap,
                  {
                    width: scaleSlotsSize(width, 36),
                    height: scaleSlotsSize(width, 36),
                    borderRadius: scaleSlotsSize(width, 10),
                  },
                ]}
              >
                <FileCheck color="#386EFF" size={iconSize} strokeWidth={2} />
              </View>
              <Text
                style={[
                  styles.detailLabel,
                  { fontSize: scaleSlotsSize(width, 13) },
                ]}
              >
                {service.label}
              </Text>
              <Text
                style={[
                  styles.serviceStatus,
                  { fontSize: scaleSlotsSize(width, 13) },
                ]}
              >
                {service.statusLabel}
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
            paddingTop: scaleSlotsSize(width, 12),
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => toast.info('Invoice download will be available soon.')}
          style={[styles.footerButton, styles.footerButtonOutline]}
        >
          <Download
            color="#386EFF"
            size={scaleSlotsSize(width, 16)}
            strokeWidth={2}
          />
          <Text
            style={[
              styles.footerButtonOutlineText,
              { fontSize: scaleSlotsSize(width, 13) },
            ]}
          >
            Download Invoice
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => toast.info('Support chat will open here.')}
          style={[styles.footerButton, styles.footerButtonPrimary]}
        >
          <Headphones
            color="#fff"
            size={scaleSlotsSize(width, 16)}
            strokeWidth={2}
          />
          <Text
            style={[
              styles.footerButtonPrimaryText,
              { fontSize: scaleSlotsSize(width, 13) },
            ]}
          >
            Contact Support
          </Text>
        </Pressable>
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
  hero: {
    gap: 16,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  heroTitleBlock: {
    flex: 1,
    minWidth: 160,
    gap: 8,
  },
  visaTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  visaCategoryBadge: {
    alignSelf: 'flex-start',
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
  bookingIdBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    maxWidth: '100%',
  },
  bookingIdLabel: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    flexShrink: 1,
  },
  bookingIdValue: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  copyButton: {
    padding: 2,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 4,
  },
  cardTitle: {
    marginBottom: 8,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F7',
  },
  detailIconWrap: {
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  detailLabel: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#6D7482',
  },
  detailValue: {
    flexShrink: 1,
    maxWidth: '42%',
    textAlign: 'right',
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  serviceStatus: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#0DA500',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FBFBFB',
    borderTopWidth: 1,
    borderTopColor: '#EEF1F7',
  },
  footerButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
  },
  footerButtonOutline: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#386EFF',
  },
  footerButtonPrimary: {
    backgroundColor: '#386EFF',
  },
  footerButtonOutlineText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  footerButtonPrimaryText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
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
  },
});
