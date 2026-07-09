import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { BellRing, Clock3, MapPinPlus } from 'lucide-react-native';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { SlotCountryFlag } from '@/features/slots/components/slot-country-flag';
import { SlotsDashedDivider } from '@/features/slots/components/slots-dashed-divider';
import { scaleSlotsSize } from '@/features/slots/constants/slotsLayout';

type SlotAlertListCardProps = {
  countryName: string;
  alpha2: string;
  visaCenter: string;
  expiresOnLabel: string;
  notifyChannels: string;
  isActive?: boolean;
  slotAvailable?: boolean;
  onViewDetails?: () => void;
  onBookNow?: () => void;
};

function DetailRow({
  Icon,
  label,
  value,
  width,
}: {
  Icon: LucideIcon;
  label: string;
  value: string;
  width: number;
}) {
  const iconSize = scaleSlotsSize(width, 14);
  const fontSize = scaleSlotsSize(width, 12);

  return (
    <View style={styles.detailRow}>
      <Icon color="#386EFF" size={iconSize} strokeWidth={2} />
      <Text style={[styles.detailText, { fontSize }]} numberOfLines={2}>
        <Text style={styles.detailLabel}>{label}: </Text>
        <Text style={styles.detailValue}>{value}</Text>
      </Text>
    </View>
  );
}

export function SlotAlertListCard({
  countryName,
  alpha2,
  visaCenter,
  expiresOnLabel,
  notifyChannels,
  isActive = true,
  slotAvailable = false,
  onViewDetails,
  onBookNow,
}: SlotAlertListCardProps) {
  const { width } = useWindowDimensions();
  const flagSize = scaleSlotsSize(width, 40);
  const padding = scaleSlotsSize(width, 14);
  const borderRadius = 14;

  return (
    <View
      style={[
        styles.card,
        slotAvailable && styles.cardAvailable,
        { borderRadius },
      ]}
    >
      <View style={{ padding }}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <SlotCountryFlag alpha2={alpha2} size={flagSize} />
            <Text
              style={[
                styles.countryTitle,
                { fontSize: scaleSlotsSize(width, 15) },
              ]}
              numberOfLines={1}
            >
              {countryName} visa
            </Text>
          </View>
          {isActive ? (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>Active</Text>
            </View>
          ) : null}
        </View>

        {slotAvailable ? (
          <Text
            style={[
              styles.availableText,
              {
                fontSize: scaleSlotsSize(width, 13),
                marginBottom: scaleSlotsSize(width, 10),
              },
            ]}
          >
            Appointment Slot is available
          </Text>
        ) : null}

        <View
          style={[
            styles.detailsBlock,
            slotAvailable ? styles.detailsBlockAvailable : null,
          ]}
        >
          <DetailRow
            Icon={MapPinPlus}
            label="Visa Center"
            value={visaCenter}
            width={width}
          />
          <DetailRow
            Icon={Clock3}
            label="Expires on"
            value={expiresOnLabel}
            width={width}
          />
          <DetailRow
            Icon={BellRing}
            label="Notify on"
            value={notifyChannels}
            width={width}
          />
        </View>

        {!slotAvailable ? (
          <>
            <SlotsDashedDivider style={styles.divider} />
            <Pressable
              accessibilityRole="button"
              onPress={onViewDetails}
              style={styles.viewDetailsButton}
            >
              <Text
                style={[
                  styles.viewDetailsText,
                  { fontSize: scaleSlotsSize(width, 13) },
                ]}
              >
                View Details
              </Text>
              <Ionicons
                name="chevron-forward"
                size={scaleSlotsSize(width, 14)}
                color="#386EFF"
              />
            </Pressable>
          </>
        ) : null}
      </View>

      {slotAvailable ? (
        <>
          <SlotsDashedDivider
            color="#B8E6C6"
            style={[styles.availableDivider, { marginHorizontal: padding }]}
          />
          <LinearGradient
            colors={['#FFFFFF', '#F3FBF2', '#E7F6E5']}
            locations={[0, 0.45, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[
              styles.availableFooter,
              {
                paddingHorizontal: padding,
                paddingTop: scaleSlotsSize(width, 12),
                paddingBottom: scaleSlotsSize(width, 14),
                borderBottomLeftRadius: borderRadius,
                borderBottomRightRadius: borderRadius,
              },
            ]}
          >
            <Button
              label="Book Now"
              variant="primary"
              size="md"
              onPress={onBookNow}
            />
          </LinearGradient>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  cardAvailable: {
    borderColor: '#B8E6C6',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  countryTitle: {
    flex: 1,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  activeBadge: {
    borderRadius: 12,
    backgroundColor: '#E8F7EE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 0,
  },
  activeBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1f9d55',
  },
  availableText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1f9d55',
  },
  detailsBlock: {
    gap: 8,
    marginBottom: 12,
  },
  detailsBlockAvailable: {
    marginBottom: 0,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
  },
  detailLabel: {
    color: '#6D7482',
  },
  detailValue: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  divider: {
    marginBottom: 10,
  },
  availableDivider: {
    marginTop: 12,
    marginBottom: 0,
  },
  availableFooter: {
    width: '100%',
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  viewDetailsText: {
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
