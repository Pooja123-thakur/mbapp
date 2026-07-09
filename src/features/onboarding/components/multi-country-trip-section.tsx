import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import type { Country } from '@/features/onboarding/types/country';
import { formatTravelDateRange } from '@/features/onboarding/utils/formatTravelDateRange';

export type SchengenTripLeg = {
  id: string;
  country: Country;
  travelStart: Date | null;
  travelEnd: Date | null;
  isPrimary: boolean;
};

type MultiCountryTripSectionProps = {
  legs: SchengenTripLeg[];
  compact?: boolean;
  hideSectionTitle?: boolean;
  onOpenCalendar: (legId: string) => void;
  onRemoveLeg: (legId: string) => void;
  onAddCountry: () => void;
};

function getStayDurationDays(start: Date, end: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((end.getTime() - start.getTime()) / msPerDay) + 1;
}

export function getMainDestinationCountry(
  legs: SchengenTripLeg[],
): Country | null {
  const datedLegs = legs.filter((leg) => leg.travelStart && leg.travelEnd);
  if (datedLegs.length === 0) {
    return legs[0]?.country ?? null;
  }

  return datedLegs.reduce((longest, leg) => {
    const currentDays = getStayDurationDays(leg.travelStart!, leg.travelEnd!);
    const longestDays = getStayDurationDays(
      longest.travelStart!,
      longest.travelEnd!,
    );
    return currentDays > longestDays ? leg : longest;
  }).country;
}

export function getFirstEntryCountry(legs: SchengenTripLeg[]): Country | null {
  const datedLegs = legs.filter((leg) => leg.travelStart);
  if (datedLegs.length === 0) {
    return legs[0]?.country ?? null;
  }

  return datedLegs.reduce((earliest, leg) =>
    leg.travelStart!.getTime() < earliest.travelStart!.getTime()
      ? leg
      : earliest,
  ).country;
}

export function areAllLegsComplete(legs: SchengenTripLeg[]): boolean {
  return (
    legs.length > 0 &&
    legs.every((leg) => leg.travelStart != null && leg.travelEnd != null)
  );
}

export function MultiCountryTripSection({
  legs,
  compact = false,
  hideSectionTitle = false,
  onOpenCalendar,
  onRemoveLeg,
  onAddCountry,
}: MultiCountryTripSectionProps) {
  const mainDestination = getMainDestinationCountry(legs);
  const firstEntry = getFirstEntryCountry(legs);
  const showSummary = areAllLegsComplete(legs);

  return (
    <View style={compact && !hideSectionTitle && styles.compactRoot}>
      {compact ? (
        hideSectionTitle ? null : (
          <Text style={styles.compactSectionTitle}>Your Trip</Text>
        )
      ) : (
        <View style={styles.tipHeader}>
          <View style={styles.tipIconWrap}>
            <Ionicons name="calendar-outline" size={24} color="#386EFF" />
          </View>
          <View style={styles.tipCopy}>
            <Text style={styles.tipTitle}>Your Schengen Tip</Text>
            <Text style={styles.tipSubtitle}>
              Add each country, then select travel dates for every stop.
            </Text>
          </View>
        </View>
      )}

      <View style={[styles.legsList, compact && styles.legsListCompact]}>
        {legs.map((leg) => {
          const hasDates = leg.travelStart != null && leg.travelEnd != null;

          return (
            <View
              key={leg.id}
              style={[styles.legRow, compact && styles.legRowCompact]}
            >
              <CountryFlag alpha2={leg.country.alpha2} size="md" />

              <View style={styles.legCopy}>
                <Text style={styles.legCountryName} numberOfLines={1}>
                  {leg.country.name}
                </Text>
                {hasDates ? (
                  <Text style={styles.legDates} numberOfLines={2}>
                    {formatTravelDateRange(leg.travelStart!, leg.travelEnd!)}
                  </Text>
                ) : (
                  <Text style={styles.legDatesHint} numberOfLines={2}>
                    Select travel dates for this country
                  </Text>
                )}
              </View>

              <View style={styles.legActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Select travel dates for ${leg.country.name}`}
                  onPress={() => onOpenCalendar(leg.id)}
                  style={styles.calendarAction}
                >
                  <Ionicons name="calendar-outline" size={18} color="#386EFF" />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    leg.isPrimary
                      ? `Change ${leg.country.name}`
                      : `Remove ${leg.country.name}`
                  }
                  onPress={() => onRemoveLeg(leg.id)}
                  style={styles.deleteAction}
                >
                  <Ionicons name="trash-outline" size={18} color="#e05b6d" />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onAddCountry}
        style={styles.addCountryButton}
      >
        <Ionicons name="add" size={18} color="#386EFF" />
        <Text style={styles.addCountryText}>Add another Schengen country</Text>
      </Pressable>

      {showSummary ? (
        <View style={[styles.summaryRow, compact && styles.summaryRowCompact]}>
          <View
            style={[styles.summaryItem, compact && styles.summaryItemStacked]}
          >
            <Ionicons name="location-outline" size={16} color="#386EFF" />
            <Text style={styles.summaryText}>
              Main Destination (Longest Stay):{' '}
              <Text style={styles.summaryHighlight}>
                {mainDestination?.name}
              </Text>
            </Text>
          </View>

          {compact ? null : <View style={styles.summaryDivider} />}

          <View
            style={[styles.summaryItem, compact && styles.summaryItemStacked]}
          >
            <Ionicons name="airplane-outline" size={16} color="#386EFF" />
            <Text style={styles.summaryText}>
              First Entry:{' '}
              <Text style={styles.summaryHighlight}>{firstEntry?.name}</Text>
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  compactRoot: {
    marginTop: 4,
  },
  compactSectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#e8f0ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCopy: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  tipSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: '#8c95ac',
  },
  legsList: {
    marginTop: 16,
    gap: 10,
  },
  legsListCompact: {
    marginTop: 0,
    gap: 12,
  },
  legRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#e3e8f4',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  legRowCompact: {
    alignItems: 'flex-start',
    paddingVertical: 14,
  },
  legCopy: {
    flex: 1,
    minWidth: 0,
  },
  legActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  legCountryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  legDates: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '500',
    color: '#386EFF',
  },
  legDatesHint: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: '#8c95ac',
  },
  calendarAction: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#e8f0ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteAction: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#fdeef1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCountryButton: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#9eb8ff',
    borderRadius: 14,
    backgroundColor: '#f3f7ff',
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  addCountryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#386EFF',
  },
  summaryRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryRowCompact: {
    marginTop: 16,
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 10,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 14,
    backgroundColor: '#f8faff',
    padding: 12,
  },
  summaryItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    minWidth: 0,
  },
  summaryItemStacked: {
    flex: 0,
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#d5dced',
  },
  summaryText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
    color: '#5c6478',
  },
  summaryHighlight: {
    fontWeight: '700',
    color: '#386EFF',
  },
});
