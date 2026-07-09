import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { AddTravellerModal } from '@/features/onboarding/components/add-traveller-modal';
import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { OnboardingShell } from '@/features/onboarding/components/onboarding-shell';
import { useOnboardingFlowConfig } from '@/features/onboarding/hooks/useOnboardingFlowConfig';
import { useVisaApplicationStore } from '@/features/onboarding/store/visaApplicationStore';

function AppointmentSummaryCard({
  centre,
  date,
  day,
  time,
  period,
  compact,
}: {
  centre: string;
  date: string;
  day: string;
  time: string;
  period: string;
  compact: boolean;
}) {
  return (
    <View style={styles.appointmentCard}>
      <SummaryColumn
        icon="location"
        title={centre}
        subtitle="Visa Center"
        compact={compact}
        showDivider
      />
      <SummaryColumn
        icon="calendar"
        title={date}
        subtitle={day}
        compact={compact}
        showDivider
      />
      <SummaryColumn
        icon="watch"
        title={time}
        subtitle={period}
        compact={compact}
      />
    </View>
  );
}

function SummaryColumn({
  icon,
  title,
  subtitle,
  compact,
  showDivider,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  compact: boolean;
  showDivider?: boolean;
}) {
  return (
    <View style={styles.summaryColumn}>
      {showDivider ? <View style={styles.summaryDivider} /> : null}
      <View
        style={[
          styles.summaryIconWrap,
          compact && styles.summaryIconWrapCompact,
        ]}
      >
        <Ionicons name={icon} size={compact ? 16 : 18} color="#FFFFFF" />
      </View>
      <Text
        style={[styles.summaryTitle, compact && styles.summaryTitleCompact]}
        numberOfLines={2}
      >
        {title}
      </Text>
      <Text style={styles.summarySubtitle} numberOfLines={1}>
        {subtitle}
      </Text>
    </View>
  );
}

export function WhosTravelingScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const isOrderSummaryReturn = returnTo === 'order-summary';
  const { width } = useWindowDimensions();
  const { whosTraveling, isAppointmentSlotBookingFlow } =
    useOnboardingFlowConfig();
  const appointment = useVisaApplicationStore((s) => s.appointment);
  const travellers = useVisaApplicationStore((s) => s.travellers);
  const addTraveller = useVisaApplicationStore((s) => s.addTraveller);
  const updateTraveller = useVisaApplicationStore((s) => s.updateTraveller);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingTravellerId, setEditingTravellerId] = useState<string | null>(
    null,
  );

  const editingTraveller = useMemo(
    () => travellers.find((item) => item.id === editingTravellerId) ?? null,
    [editingTravellerId, travellers],
  );

  const compact = width < 360;

  const returnToOrderSummary = () => {
    router.replace('/onboarding/order-summary');
  };

  const handleBack = () => {
    if (isOrderSummaryReturn) {
      returnToOrderSummary();
      return;
    }

    router.back();
  };

  const handleContinue = () => {
    if (isOrderSummaryReturn) {
      returnToOrderSummary();
      return;
    }

    if (isAppointmentSlotBookingFlow) {
      router.push('/slots/review-slot-booking-pay');
      return;
    }

    router.push('/onboarding/travel-services');
  };

  useEffect(() => {
    if (isOrderSummaryReturn || travellers.length > 0) {
      return;
    }

    router.replace('/onboarding/passport-details-review');
  }, [isOrderSummaryReturn, router, travellers.length]);

  const appointmentSummary = useMemo(
    () => ({
      centre: appointment?.cityName
        ? `${appointment.cityName} VFS`
        : 'New Delhi VFS',
      date: appointment?.dateLabel ?? '28 May/2026',
      day: appointment?.dayLabel ?? 'Thursday',
      time: appointment?.timeLabel ?? 'After 12 PM',
      period: appointment?.timingPeriod ?? 'Afternoon',
    }),
    [appointment],
  );

  return (
    <>
      <OnboardingShell
        title=""
        stepLabel={whosTraveling.stepLabel}
        currentStep={whosTraveling.currentStep}
        totalSteps={whosTraveling.totalSteps}
        footerPinnedToBottom
        skipLabel="Skip for now"
        onBack={handleBack}
        onSkip={handleContinue}
        footer={
          <Button
            label={
              isOrderSummaryReturn
                ? 'Save & Return'
                : isAppointmentSlotBookingFlow
                  ? 'Continue to Order Summary'
                  : 'Continue to Travel Services'
            }
            variant="primary"
            rightIcon="arrow-forward"
            onPress={handleContinue}
          />
        }
      >
        <View style={styles.content}>
          <View style={styles.pageHeader}>
            <Ionicons
              name="person"
              size={compact ? 34 : 40}
              color="#386EFF"
              style={styles.pageHeaderIcon}
            />
            <View style={styles.pageHeaderCopy}>
              <Text
                style={[styles.pageTitle, compact && styles.pageTitleCompact]}
              >
                Who&apos;s Traveling
              </Text>
              <Text
                style={[
                  styles.pageSubtitle,
                  compact && styles.pageSubtitleCompact,
                ]}
              >
                Add all travellers included in this visa application before
                continuing.
              </Text>
            </View>
          </View>

          <AppointmentSummaryCard
            centre={appointmentSummary.centre}
            date={appointmentSummary.date}
            day={appointmentSummary.day}
            time={appointmentSummary.time}
            period={appointmentSummary.period}
            compact={compact}
          />

          <Text
            style={[styles.sectionTitle, compact && styles.sectionTitleCompact]}
          >
            Travellers ({travellers.length})
          </Text>

          <View style={styles.travellerList}>
            {travellers.map((traveller) => {
              const initials =
                `${traveller.firstName[0] ?? ''}${traveller.lastName[0] ?? ''}`.toUpperCase();
              const displayName =
                `${traveller.firstName} ${traveller.lastName}`.trim();

              return (
                <View key={traveller.id} style={styles.travellerCard}>
                  <View style={styles.travellerTopRow}>
                    <View
                      style={[styles.avatar, compact && styles.avatarCompact]}
                    >
                      <Text
                        style={[
                          styles.avatarText,
                          compact && styles.avatarTextCompact,
                        ]}
                      >
                        {initials}
                      </Text>
                    </View>

                    <View style={styles.travellerHeader}>
                      <View style={styles.travellerIdentity}>
                        <Text
                          style={[
                            styles.travellerName,
                            compact && styles.travellerNameCompact,
                          ]}
                        >
                          {displayName}
                        </Text>
                        {traveller.isPrimary ? (
                          <View style={styles.applicantBadge}>
                            <Text style={styles.applicantBadgeText}>
                              Primary Applicant
                            </Text>
                          </View>
                        ) : travellers.length > 1 ? (
                          <View style={styles.applicantBadge}>
                            <Text style={styles.applicantBadgeText}>
                              Additional Applicant
                            </Text>
                          </View>
                        ) : null}
                      </View>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${displayName}`}
                        onPress={() => setEditingTravellerId(traveller.id)}
                        style={[
                          styles.editButton,
                          compact && styles.editButtonCompact,
                        ]}
                      >
                        <Ionicons
                          name="create-outline"
                          size={compact ? 16 : 18}
                          color="#386EFF"
                        />
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.travellerMetaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="card-outline" size={14} color="#8c95ac" />
                      <Text style={styles.metaText} numberOfLines={1}>
                        Passport : {traveller.passportNumber}
                      </Text>
                    </View>
                    <View style={[styles.metaItem, styles.metaItemRight]}>
                      <CountryFlag
                        alpha2={traveller.nationality.alpha2}
                        size="sm"
                      />
                      <Text style={styles.metaText} numberOfLines={1}>
                        Nationality:{traveller.nationality.name}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setAddModalVisible(true)}
            style={styles.addTravellerButton}
          >
            <Ionicons name="add" size={20} color="#386EFF" />
            <Text style={styles.addTravellerText}>Add another traveller</Text>
          </Pressable>
        </View>
      </OnboardingShell>

      <AddTravellerModal
        visible={addModalVisible || editingTravellerId != null}
        mode={editingTravellerId ? 'edit' : 'add'}
        initialTraveller={
          editingTraveller
            ? {
                firstName: editingTraveller.firstName,
                lastName: editingTraveller.lastName,
                passportNumber: editingTraveller.passportNumber,
                nationality: editingTraveller.nationality,
              }
            : null
        }
        onClose={() => {
          setAddModalVisible(false);
          setEditingTravellerId(null);
        }}
        onSave={(traveller) => {
          if (editingTravellerId) {
            updateTraveller(editingTravellerId, traveller);
            setEditingTravellerId(null);
            return;
          }

          addTraveller(traveller);
          setAddModalVisible(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 18,
    paddingBottom: 8,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  pageHeaderIcon: {
    marginTop: 2,
  },
  pageHeaderCopy: {
    flex: 1,
    paddingTop: 2,
  },
  pageTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pageTitleCompact: {
    fontSize: 22,
    lineHeight: 28,
  },
  pageSubtitle: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#737780',
  },
  pageSubtitleCompact: {
    fontSize: 14,
    lineHeight: 20,
  },
  appointmentCard: {
    flexDirection: 'row',
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e8ecf5',
  },
  summaryColumn: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
    position: 'relative',
  },
  summaryDivider: {
    position: 'absolute',
    left: 0,
    top: 6,
    bottom: 6,
    width: 1,
    backgroundColor: '#e8ecf5',
  },
  summaryIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#386EFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  summaryIconWrapCompact: {
    width: 32,
    height: 32,
    borderRadius: 9,
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    textAlign: 'center',
    lineHeight: 17,
  },
  summaryTitleCompact: {
    fontSize: 11,
    lineHeight: 15,
  },
  summarySubtitle: {
    marginTop: 4,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 2,
  },
  sectionTitleCompact: {
    fontSize: 16,
  },
  travellerList: {
    gap: 12,
  },
  travellerCard: {
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  travellerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCompact: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  avatarTextCompact: {
    fontSize: 14,
  },
  travellerHeader: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  travellerIdentity: {
    flex: 1,
    gap: 8,
    paddingTop: 2,
  },
  travellerName: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  travellerNameCompact: {
    fontSize: 15,
  },
  applicantBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#eef3ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  applicantBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonCompact: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  travellerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 14,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    minWidth: 0,
  },
  metaItemRight: {
    justifyContent: 'flex-end',
  },
  metaText: {
    flexShrink: 1,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  addTravellerButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#b8ccff',
    borderRadius: 16,
    backgroundColor: '#f4f7ff',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  addTravellerText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
