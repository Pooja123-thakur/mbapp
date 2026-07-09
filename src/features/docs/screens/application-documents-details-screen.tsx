import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DocumentsContent } from '@/features/application/screens/documents-content';
import { DOCS_SCREEN_BACKGROUND } from '@/features/docs/constants/docsData';
import { CountryFlag } from '@/features/onboarding/components/country-flag';

export function ApplicationDocumentsDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View
        pointerEvents="none"
        style={[styles.notchCover, { height: insets.top }]}
      />

      <ScrollView
        bounces
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 12,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={18} color="#1a1a2e" />
          </Pressable>
          <Text style={styles.headerTitle}>Applications Details</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.applicationHeaderCard}>
          <CountryFlag alpha2="IT" size="md" />
          <View style={styles.countryCopy}>
            <Text style={styles.countryName}>Italy visa</Text>
            <View style={styles.schengenBadge}>
              <Text style={styles.schengenBadgeText}>Schengen Visa</Text>
            </View>
          </View>
          <View style={styles.bookingCopy}>
            <Text style={styles.bookingLabel}>Booking ID:</Text>
            <View style={styles.bookingValueRow}>
              <Text style={styles.bookingValue}>SW1234578</Text>
              <Ionicons name="copy-outline" size={14} color="#8c95ac" />
            </View>
          </View>
        </View>

        <DocumentsContent showHeading={false} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: DOCS_SCREEN_BACKGROUND,
  },
  notchCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: DOCS_SCREEN_BACKGROUND,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF3FF',
  },
  headerTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  headerSpacer: {
    width: 36,
  },
  applicationHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  countryCopy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  countryName: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  schengenBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#E1E9FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  schengenBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  bookingCopy: {
    alignItems: 'flex-end',
    gap: 2,
    flexShrink: 0,
  },
  bookingLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  bookingValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bookingValue: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
