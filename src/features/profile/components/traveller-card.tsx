import { CreditCard, Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CountryFlag } from '@/features/onboarding/components/country-flag';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';
import type { SavedTraveller } from '@/features/profile/store/savedTravellersStore';

type TravellerCardProps = {
  traveller: SavedTraveller;
  onPressEdit?: () => void;
};

export function TravellerCard({ traveller, onPressEdit }: TravellerCardProps) {
  const initials = `${traveller.firstName[0] ?? ''}`.toUpperCase();
  const displayName = `${traveller.firstName} ${traveller.lastName}`.trim();

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        <View style={styles.identity}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={2}>
              {displayName}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit ${displayName}`}
              onPress={onPressEdit}
            >
              {({ pressed }) => (
                <View style={[styles.editButton, pressed && styles.pressed]}>
                  <Pencil
                    color={PROFILE_COLORS.primary}
                    size={15}
                    strokeWidth={2.2}
                  />
                </View>
              )}
            </Pressable>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {traveller.isPrimary
                ? 'Primary Applicant'
                : 'Additional Applicant'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <CreditCard color={PROFILE_COLORS.muted} size={14} strokeWidth={2} />
          <Text style={styles.metaText} numberOfLines={1}>
            Passport : {traveller.passportNumber}
          </Text>
        </View>

        <View style={[styles.metaItem, styles.metaItemRight]}>
          <CountryFlag alpha2={traveller.citizenshipAlpha2} size="sm" />
          <Text style={styles.metaText} numberOfLines={1}>
            Nationality: {traveller.citizenship}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: PROFILE_COLORS.border,
    borderRadius: 16,
    backgroundColor: PROFILE_COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PROFILE_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.primary,
  },
  identity: {
    flex: 1,
    gap: 0,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: PROFILE_COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.primary,
  },
  editButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: PROFILE_COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  pressed: {
    opacity: 0.88,
  },
  metaRow: {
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
    flex: 1,
    minWidth: 0,
  },
  metaItemRight: {
    justifyContent: 'flex-end',
  },
  metaText: {
    flexShrink: 1,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#5c6478',
  },
});
