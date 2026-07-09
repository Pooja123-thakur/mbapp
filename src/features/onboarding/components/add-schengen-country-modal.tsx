import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CountrySheetListItem } from '@/features/onboarding/components/country-sheet-list-item';
import { getPopularCountries } from '@/features/onboarding/constants/popularCountries';
import type { Country } from '@/features/onboarding/types/country';
import { FlashList } from '@/lib/flashList';

type AddSchengenCountryModalProps = {
  visible: boolean;
  countries: Country[];
  excludedAlpha2: string[];
  loading: boolean;
  errorMessage?: string | null;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onAddCountry: (country: Country) => void;
  onClose: () => void;
  onRetry: () => void;
};

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.88;
const HORIZONTAL_GUTTER = 20;

export function AddSchengenCountryModal({
  visible,
  countries,
  excludedAlpha2,
  loading,
  errorMessage,
  searchQuery,
  onSearchQueryChange,
  onAddCountry,
  onClose,
  onRetry,
}: AddSchengenCountryModalProps) {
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

  const excluded = useMemo(() => new Set(excludedAlpha2), [excludedAlpha2]);
  const isSearching = searchQuery.trim().length > 0;

  const displayCountries = useMemo(() => {
    const available = countries.filter(
      (country) => !excluded.has(country.alpha2),
    );
    if (isSearching) {
      const term = searchQuery.trim().toLowerCase();
      return available.filter(
        (country) =>
          country.name.toLowerCase().includes(term) ||
          country.alpha2.toLowerCase().includes(term),
      );
    }

    return getPopularCountries(available);
  }, [countries, excluded, isSearching, searchQuery]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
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
          accessibilityLabel="Close add Schengen country"
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
        />

        <Animated.View
          entering={SlideInDown.duration(280)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheetDock,
            { width: overlayWidth, height: sheetHeight },
          ]}
        >
          <View style={styles.sheetBody}>
            <View
              style={[
                styles.sheetSection,
                { paddingHorizontal: HORIZONTAL_GUTTER },
              ]}
            >
              <View style={styles.sheetHeaderRow}>
                <View style={{ flex: 1 }} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  onPress={onClose}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={20} color="#8c95ac" />
                </Pressable>
              </View>

              <Text style={styles.sheetTitle}>Add a Schengen Country</Text>
              <Text style={styles.sheetSubtitle}>
                Select a Country you{"'"}ll be Visiting on this trip
              </Text>

              <View style={styles.searchBar}>
                <Ionicons name="search" size={18} color="#8ea0cb" />
                <TextInput
                  value={searchQuery}
                  onChangeText={onSearchQueryChange}
                  placeholder="Search your dream Schengen Country ...."
                  placeholderTextColor="#8ea0cb"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.searchInput}
                />
              </View>
            </View>

            {loading ? (
              <View style={styles.centeredState}>
                <ActivityIndicator size="small" color="#386EFF" />
                <Text style={styles.stateText}>Loading countries...</Text>
              </View>
            ) : null}

            {!loading && errorMessage ? (
              <View style={styles.centeredState}>
                <Text style={styles.errorText}>{errorMessage}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onRetry}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </Pressable>
              </View>
            ) : null}

            {!loading && !errorMessage ? (
              <View
                style={[
                  styles.listSection,
                  { paddingHorizontal: HORIZONTAL_GUTTER },
                ]}
              >
                <FlashList
                  data={displayCountries}
                  estimatedItemSize={60}
                  keyExtractor={(item) => item.alpha2}
                  keyboardShouldPersistTaps="handled"
                  style={styles.list}
                  contentContainerStyle={{
                    paddingBottom: footerSafePadding + 16,
                  }}
                  ListHeaderComponent={
                    !isSearching ? (
                      <Text style={styles.listHeaderTitle}>
                        Popular Destination
                      </Text>
                    ) : (
                      <Text style={styles.listHeaderTitle}>Search results</Text>
                    )
                  }
                  ListEmptyComponent={
                    <View style={styles.emptyState}>
                      <Text style={styles.stateText}>No countries found.</Text>
                    </View>
                  }
                  renderItem={({ item }) => (
                    <CountrySheetListItem
                      country={item}
                      selected={false}
                      onToggle={() => onAddCountry(item)}
                    />
                  )}
                />
              </View>
            ) : null}
          </View>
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
    flex: 1,
    width: '100%',
  },
  sheetSection: {
    paddingTop: 12,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    marginBottom: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#f3f5f9',
  },
  sheetTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  sheetSubtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: '#8c95ac',
  },
  searchBar: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    borderRadius: 16,
    backgroundColor: '#fafbff',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1a1a2e',
  },
  listSection: {
    flex: 1,
    marginTop: 16,
    width: '100%',
  },
  list: {
    flex: 1,
    width: '100%',
  },
  listHeaderTitle: {
    marginBottom: 12,
    fontSize: 13,
    fontWeight: '500',
    color: '#8c95ac',
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  stateText: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 14,
    color: '#8c95ac',
  },
  errorText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#8a2f45',
  },
  retryButton: {
    marginTop: 16,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryButtonText: {
    fontWeight: '600',
    color: '#fff',
  },
});
