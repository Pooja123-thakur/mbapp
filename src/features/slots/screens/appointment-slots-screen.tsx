import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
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

import { toast } from '@/components/ui/toast';
import { AppointmentSlotCard } from '@/features/slots/components/appointment-slot-card';
import { AppointmentSlotsFiltersModal } from '@/features/slots/components/appointment-slots-filters-modal';
import { AppointmentSlotsHeader } from '@/features/slots/components/appointment-slots-header';
import { AppointmentSlotsSearchRow } from '@/features/slots/components/appointment-slots-search-row';
import { AppointmentSlotsSectionHeader } from '@/features/slots/components/appointment-slots-section-header';
import {
  AppointmentSlotsSegmentedTabs,
  type SegmentedTabOption,
} from '@/features/slots/components/appointment-slots-segmented-tabs';
import { MyBookingCard } from '@/features/slots/components/my-booking-card';
import { MyBookingsFilterChips } from '@/features/slots/components/my-bookings-filter-chips';
import { SlotAlertListCard } from '@/features/slots/components/slot-alert-list-card';
import { SlotAlertsStatsRow } from '@/features/slots/components/slot-alerts-stats-row';
import {
  ALERT_SLOTS,
  AVAILABLE_SLOTS,
  AVAILABLE_TAB_ALERT_PREVIEW_COUNT,
  AVAILABLE_TAB_PREVIEW_COUNT,
  buildSlotAlertFlowContext,
  MY_BOOKING_FILTERS,
  MY_BOOKING_SLOTS,
  SLOT_ALERTS_STATS,
} from '@/features/slots/constants/appointmentSlotsData';
import {
  applyAppointmentSlotsFilters,
  type AppointmentSlotsFilters,
  DEFAULT_APPOINTMENT_SLOTS_FILTERS,
} from '@/features/slots/constants/appointmentSlotsFilters';
import {
  resolveSlotsCardWidth,
  resolveSlotsGridColumns,
  resolveSlotsGridGap,
  resolveSlotsHorizontalPadding,
  resolveSlotsListGap,
  resolveSlotsScrollBottomPadding,
  resolveSlotsSectionGap,
  scaleSlotsSize,
} from '@/features/slots/constants/slotsLayout';
import { useSlotAlertFlowStore } from '@/features/slots/store/slotAlertFlowStore';
import { useSlotBookingStore } from '@/features/slots/store/slotBookingStore';
import type {
  AppointmentSlotsTab,
  AvailableSlotItem,
  MyBookingFilter,
} from '@/features/slots/types/appointmentSlots';
import { consumePendingSlotsTab } from '@/features/slots/utils/navigateToSlotsTab';

const TAB_ORDER: AppointmentSlotsTab[] = [
  'available',
  'my-booking',
  'slot-alerts',
];

const SLOT_ALERTS_TAB_INDEX = TAB_ORDER.indexOf('slot-alerts');

const TAB_LABELS: Record<AppointmentSlotsTab, string> = {
  available: 'Available',
  'my-booking': 'My Booking',
  'slot-alerts': 'Slot Alerts',
};

function chunkIntoRows<T>(items: T[], columns: number): T[][] {
  const rows: T[][] = [];

  for (let index = 0; index < items.length; index += columns) {
    rows.push(items.slice(index, index + columns));
  }

  return rows;
}

function TabSectionTitle({ title }: { title: string }) {
  const { width } = useWindowDimensions();
  const horizontalPadding = resolveSlotsHorizontalPadding(width);

  return (
    <Text
      style={[
        styles.tabSectionTitle,
        {
          paddingHorizontal: horizontalPadding,
          marginBottom: scaleSlotsSize(width, 10),
          fontSize: scaleSlotsSize(width, 18),
        },
      ]}
    >
      {title}
    </Text>
  );
}

export function AppointmentSlotsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const pagerRef = useRef<ScrollView>(null);
  const [activeTab, setActiveTab] = useState<AppointmentSlotsTab>('available');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingFilter, setBookingFilter] = useState<MyBookingFilter>('all');
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [slotFilters, setSlotFilters] = useState<AppointmentSlotsFilters>(
    DEFAULT_APPOINTMENT_SLOTS_FILTERS,
  );

  const horizontalPadding = resolveSlotsHorizontalPadding(width);
  const gridGap = resolveSlotsGridGap(width);
  const sectionGap = resolveSlotsSectionGap(width);
  const gridColumns = resolveSlotsGridColumns(width);
  const flagSize = scaleSlotsSize(width, 44);
  const listGap = resolveSlotsListGap(width);
  const scrollBottomPadding = resolveSlotsScrollBottomPadding(
    width,
    insets.bottom,
  );

  const pageWidth = width;
  const cardWidth = resolveSlotsCardWidth(
    pageWidth,
    gridColumns,
    horizontalPadding,
    gridGap,
  );

  const tabs = useMemo<SegmentedTabOption[]>(
    () => [
      { id: 'available', label: 'Available', count: AVAILABLE_SLOTS.length },
      { id: 'my-booking', label: 'My Booking', count: MY_BOOKING_SLOTS.length },
      { id: 'slot-alerts', label: 'Slot Alerts', count: ALERT_SLOTS.length },
    ],
    [],
  );

  const filteredAvailable = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filteredByQuery = query
      ? AVAILABLE_SLOTS.filter((item) =>
          item.countryName.toLowerCase().includes(query),
        )
      : AVAILABLE_SLOTS;

    return applyAppointmentSlotsFilters(filteredByQuery, slotFilters).slice(
      0,
      AVAILABLE_TAB_PREVIEW_COUNT,
    );
  }, [searchQuery, slotFilters]);

  const availableTabAlertPreview = useMemo(
    () =>
      ALERT_SLOTS.slice(0, AVAILABLE_TAB_ALERT_PREVIEW_COUNT).map((item) => ({
        id: item.id,
        countryName: item.countryName,
        alpha2: item.alpha2,
        vacLabel: `VAC : ${item.visaCenter}`,
      })),
    [],
  );

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'all') {
      return MY_BOOKING_SLOTS;
    }

    return MY_BOOKING_SLOTS.filter((item) => item.status === bookingFilter);
  }, [bookingFilter]);

  const goToTab = (tab: AppointmentSlotsTab, index: number) => {
    setActiveTab(tab);
    pagerRef.current?.scrollTo({ x: index * pageWidth, animated: true });
  };

  const scrollPagerToTab = useCallback(
    (tab: AppointmentSlotsTab) => {
      const tabIndex = TAB_ORDER.indexOf(tab);
      if (tabIndex < 0) {
        return;
      }

      setActiveTab(tab);

      const tryScroll = (attempt = 0) => {
        if (pageWidth <= 0) {
          if (attempt < 8) {
            requestAnimationFrame(() => tryScroll(attempt + 1));
          }
          return;
        }

        pagerRef.current?.scrollTo({
          x: tabIndex * pageWidth,
          animated: false,
        });
      };

      requestAnimationFrame(() => tryScroll());
    },
    [pageWidth],
  );

  useFocusEffect(
    useCallback(() => {
      consumePendingSlotsTab(scrollPagerToTab);
    }, [scrollPagerToTab]),
  );

  const handlePagerScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
    const nextTab = TAB_ORDER[index] ?? 'available';
    setActiveTab(nextTab);
  };

  const handleFilterPress = () => {
    setFiltersVisible(true);
  };

  const handleViewAll = (tab: AppointmentSlotsTab) => {
    if (tab === 'slot-alerts') {
      goToTab('slot-alerts', SLOT_ALERTS_TAB_INDEX);
      return;
    }

    toast.info(`View all ${TAB_LABELS[tab].toLowerCase()} coming soon.`);
  };

  const handleBookSlot = (slot: AvailableSlotItem) => {
    useSlotBookingStore.getState().startBooking(slot);
    router.push('/slots/choose-service');
  };

  const handleGetAlert = (alertId: string) => {
    const alert = ALERT_SLOTS.find((item) => item.id === alertId);
    if (!alert) {
      toast.info('Alert setup is unavailable for this destination.');
      return;
    }

    useSlotAlertFlowStore
      .getState()
      .startFlow(buildSlotAlertFlowContext(alert));
    router.push('/slots/get-slot-alert');
  };

  const renderGridRows = (
    items: {
      id: string;
      countryName: string;
      alpha2: string;
      vacLabel: string;
      earliestDateLabel?: string;
    }[],
    variant: 'available' | 'booking' | 'alert',
    onPress?: (item: AvailableSlotItem) => void,
  ) => {
    const rows = chunkIntoRows(items, gridColumns);

    return (
      <View
        style={[
          styles.grid,
          { paddingHorizontal: horizontalPadding, gap: gridGap },
        ]}
      >
        {rows.map((row, rowIndex) => (
          <View
            key={`row-${rowIndex}`}
            style={[styles.gridRow, { gap: gridGap }]}
          >
            {row.map((item) => (
              <View key={item.id} style={{ width: cardWidth }}>
                <AppointmentSlotCard
                  variant={variant}
                  countryName={item.countryName}
                  alpha2={item.alpha2}
                  vacLabel={item.vacLabel}
                  earliestDateLabel={item.earliestDateLabel}
                  flagSize={flagSize}
                  onPress={() => {
                    if (variant === 'available' && item.earliestDateLabel) {
                      handleBookSlot(item as AvailableSlotItem);
                      return;
                    }

                    if (variant === 'alert') {
                      handleGetAlert(item.id);
                      return;
                    }

                    onPress?.(item as AvailableSlotItem);
                  }}
                />
              </View>
            ))}
            {row.length < gridColumns
              ? Array.from({ length: gridColumns - row.length }).map(
                  (_, placeholderIndex) => (
                    <View
                      key={`placeholder-${placeholderIndex}`}
                      style={{ width: cardWidth }}
                    />
                  ),
                )
              : null}
          </View>
        ))}
      </View>
    );
  };

  const tabScrollContentStyle = {
    paddingBottom: scrollBottomPadding,
  };

  const listContentStyle = {
    paddingHorizontal: horizontalPadding,
    gap: listGap,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <AppointmentSlotsHeader />

      <AppointmentSlotsSegmentedTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabPress={goToTab}
      />

      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handlePagerScrollEnd}
        scrollEventThrottle={16}
        decelerationRate="fast"
        style={styles.pager}
      >
        <ScrollView
          style={{ width: pageWidth }}
          nestedScrollEnabled
          contentContainerStyle={tabScrollContentStyle}
          showsVerticalScrollIndicator={false}
        >
          <AppointmentSlotsSearchRow
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFilterPress={handleFilterPress}
          />
          <AppointmentSlotsSectionHeader
            title="Available"
            onViewAll={() => handleViewAll('available')}
          />
          {renderGridRows(filteredAvailable, 'available')}

          <View style={{ height: sectionGap }} />

          <AppointmentSlotsSectionHeader
            title="Get alerts"
            onViewAll={() => handleViewAll('slot-alerts')}
          />
          {renderGridRows(availableTabAlertPreview, 'alert')}
        </ScrollView>

        <ScrollView
          style={{ width: pageWidth }}
          nestedScrollEnabled
          contentContainerStyle={tabScrollContentStyle}
          showsVerticalScrollIndicator={false}
        >
          <TabSectionTitle title="My Bookings" />
          <View
            style={{
              paddingHorizontal: horizontalPadding,
              marginBottom: scaleSlotsSize(width, 10),
            }}
          >
            <MyBookingsFilterChips
              filters={MY_BOOKING_FILTERS}
              activeFilter={bookingFilter}
              onFilterChange={setBookingFilter}
            />
          </View>

          <View style={listContentStyle}>
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => (
                <MyBookingCard
                  key={booking.id}
                  countryName={booking.countryName}
                  alpha2={booking.alpha2}
                  visaCenter={booking.visaCenter}
                  createdLabel={booking.createdLabel}
                  statusLabel={booking.statusLabel}
                  status={booking.status}
                  currentStep={booking.currentStep}
                  onViewProgress={() => {
                    router.push({
                      pathname: '/slots/booking-details',
                      params: { id: booking.id },
                    });
                  }}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  No bookings found for this filter.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        <ScrollView
          style={{ width: pageWidth }}
          nestedScrollEnabled
          contentContainerStyle={tabScrollContentStyle}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              paddingHorizontal: horizontalPadding,
              marginBottom: scaleSlotsSize(width, 10),
            }}
          >
            <SlotAlertsStatsRow
              activeAlerts={SLOT_ALERTS_STATS.activeAlerts}
              lastCheckedLabel={SLOT_ALERTS_STATS.lastCheckedLabel}
              monitoringLabel={SLOT_ALERTS_STATS.monitoringLabel}
            />
          </View>

          <View style={listContentStyle}>
            {ALERT_SLOTS.map((alert) => (
              <SlotAlertListCard
                key={alert.id}
                countryName={alert.countryName}
                alpha2={alert.alpha2}
                visaCenter={alert.visaCenter}
                expiresOnLabel={alert.expiresOnLabel}
                notifyChannels={alert.notifyChannels}
                isActive={alert.isActive}
                slotAvailable={alert.slotAvailable}
                onViewDetails={() => {
                  router.push({
                    pathname: '/slots/alert-details',
                    params: { id: alert.id },
                  });
                }}
                onBookNow={() => {
                  const availableSlot = AVAILABLE_SLOTS.find(
                    (slot) => slot.alpha2 === alert.alpha2,
                  );
                  if (availableSlot) {
                    handleBookSlot(availableSlot);
                    return;
                  }

                  toast.info('Booking flow will open here.');
                }}
              />
            ))}
          </View>
        </ScrollView>
      </ScrollView>

      <AppointmentSlotsFiltersModal
        visible={filtersVisible}
        filters={slotFilters}
        onClose={() => setFiltersVisible(false)}
        onApply={setSlotFilters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FBFBFB',
  },
  pager: {
    flex: 1,
  },
  grid: {},
  gridRow: {
    flexDirection: 'row',
  },
  tabSectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
    textAlign: 'center',
  },
});
