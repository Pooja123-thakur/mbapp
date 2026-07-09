import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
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
import { SelectedCountriesChips } from '@/features/onboarding/components/selected-countries-chips';
import { getPopularCountries } from '@/features/onboarding/constants/popularCountries';
import type { Country } from '@/features/onboarding/types/country';
import { FlashList } from '@/lib/flashList';

import CitizenshipIcon from '../../../../assets/onboarding/profile/citizenship.svg';
import ResidencyIcon from '../../../../assets/onboarding/profile/residency.svg';

type CountrySelectorVariant = 'passport' | 'residence' | 'default';

type CountrySelectorModalProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  variant?: CountrySelectorVariant;
  selectedCountry?: Country | null;
  selectedCountries?: Country[];
  selectionMode?: 'single' | 'multiple';
  countries: Country[];
  loading: boolean;
  errorMessage?: string | null;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSelectCountry?: (country: Country) => void;
  onConfirmCountries?: (countries: Country[]) => void;
  onClearCountry?: () => void;
  minSelection?: number;
  onClose: () => void;
  onRetry: () => void;
};

const VARIANT_COPY: Record<
  Exclude<CountrySelectorVariant, 'default'>,
  { title: string; subtitle: string; searchPlaceholder: string }
> = {
  passport: {
    title: 'Select your Citizenship',
    subtitle: 'Choose the passport(s) you currently hold.',
    searchPlaceholder: 'Search Citizenship',
  },
  residence: {
    title: 'Select your Residence',
    subtitle: 'Where do you currently live?',
    searchPlaceholder: 'Search country',
  },
};

const SHEET_RADIUS = 28;
const SHEET_HEIGHT_RATIO = 0.88;
const HORIZONTAL_GUTTER = 20;
const HEADER_ICON_WRAP_SIZE = 48;
const HEADER_SVG_ICON_SIZE = 38;
const HEADER_DEFAULT_ICON_SIZE = 26;

function isCountrySelected(country: Country, selected: Country[]) {
  return selected.some((item) => item.alpha2 === country.alpha2);
}

export function CountrySelectorModal({
  visible,
  title,
  subtitle,
  variant = 'default',
  selectedCountry = null,
  selectedCountries = [],
  selectionMode = 'single',
  countries,
  loading,
  errorMessage,
  searchQuery,
  onSearchQueryChange,
  onSelectCountry,
  onConfirmCountries,
  onClearCountry,
  minSelection = 0,
  onClose,
  onRetry,
}: CountrySelectorModalProps) {
  const { width: winW, height: winH } = useWindowDimensions();
  const screen = Dimensions.get('screen');
  const insets = useSafeAreaInsets();
  const [draftCountries, setDraftCountries] =
    useState<Country[]>(selectedCountries);
  const [draftSingleCountry, setDraftSingleCountry] = useState<Country | null>(
    selectedCountry,
  );

  const overlayWidth = Math.max(winW, screen.width);
  const overlayHeight = Math.max(winH, screen.height);
  const sheetHeight = Math.round(overlayHeight * SHEET_HEIGHT_RATIO);
  const footerSafePadding = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? 12 : 8,
  );

  const variantCopy = variant !== 'default' ? VARIANT_COPY[variant] : null;
  const sheetTitle = variantCopy?.title ?? title;
  const sheetSubtitle =
    variantCopy?.subtitle ?? subtitle ?? 'Search and select a country below.';
  const searchPlaceholder = variantCopy?.searchPlaceholder ?? 'Search country';

  const headerIcon = useMemo(() => {
    if (variant === 'passport') {
      return (
        <CitizenshipIcon
          width={HEADER_SVG_ICON_SIZE}
          height={HEADER_SVG_ICON_SIZE}
        />
      );
    }

    if (variant === 'residence') {
      return (
        <ResidencyIcon
          width={HEADER_SVG_ICON_SIZE}
          height={HEADER_SVG_ICON_SIZE}
        />
      );
    }

    return (
      <Ionicons
        name="earth-outline"
        size={HEADER_DEFAULT_ICON_SIZE}
        color="#386EFF"
      />
    );
  }, [variant]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    if (selectionMode === 'multiple') {
      setDraftCountries(selectedCountries);
      return;
    }

    setDraftSingleCountry(selectedCountry);
  }, [visible, selectionMode, selectedCountries, selectedCountry]);

  const isSearching = searchQuery.trim().length > 0;

  const activeSelectedCountries =
    selectionMode === 'multiple'
      ? draftCountries
      : draftSingleCountry
        ? [draftSingleCountry]
        : [];

  const displayCountries = useMemo(() => {
    const selectedCodes = new Set(
      (selectionMode === 'multiple'
        ? draftCountries
        : draftSingleCountry
          ? [draftSingleCountry]
          : []
      ).map((country) => country.alpha2),
    );
    const base = isSearching ? countries : getPopularCountries(countries);

    return base.filter((country) => !selectedCodes.has(country.alpha2));
  }, [
    selectionMode,
    draftCountries,
    draftSingleCountry,
    countries,
    isSearching,
  ]);

  const toggleDraftCountry = (country: Country) => {
    setDraftCountries((current) => {
      if (isCountrySelected(country, current)) {
        if (current.length <= minSelection) {
          return current;
        }

        return current.filter((item) => item.alpha2 !== country.alpha2);
      }

      return [...current, country];
    });
  };

  const handleRemoveSelected = (country: Country) => {
    if (selectionMode === 'multiple') {
      toggleDraftCountry(country);
      return;
    }

    setDraftSingleCountry(null);
    onClearCountry?.();
  };

  const handleCountryToggle = (country: Country) => {
    if (selectionMode === 'multiple') {
      toggleDraftCountry(country);
      return;
    }

    setDraftSingleCountry(country);
    onSelectCountry?.(country);
  };

  const handleConfirmMultiple = () => {
    onConfirmCountries?.(draftCountries);
  };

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
          {
            width: overlayWidth,
            minHeight: overlayHeight,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close country selector"
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
        />

        <Animated.View
          entering={SlideInDown.duration(280)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheetDock,
            {
              width: overlayWidth,
              height: sheetHeight,
            },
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
                <View style={styles.sheetIconWrap}>{headerIcon}</View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  onPress={onClose}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={20} color="#8c95ac" />
                </Pressable>
              </View>

              <Text style={styles.sheetTitle}>{sheetTitle}</Text>
              <Text style={styles.sheetSubtitle}>{sheetSubtitle}</Text>

              <View style={styles.searchBar}>
                <Ionicons name="search" size={18} color="#8ea0cb" />
                <TextInput
                  value={searchQuery}
                  onChangeText={onSearchQueryChange}
                  placeholder={searchPlaceholder}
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
                    paddingBottom:
                      selectionMode === 'multiple'
                        ? 88 + footerSafePadding
                        : footerSafePadding + 16,
                  }}
                  ListHeaderComponent={
                    <View style={styles.listHeader}>
                      <SelectedCountriesChips
                        countries={activeSelectedCountries}
                        minSelection={
                          selectionMode === 'multiple' ? minSelection : 0
                        }
                        onRemove={handleRemoveSelected}
                      />

                      {!isSearching ? (
                        <>
                          <Text style={styles.listHeaderTitle}>
                            Popular Countries
                          </Text>
                          <Text style={styles.listHeaderHint}>
                            Search above to find other countries.
                          </Text>
                        </>
                      ) : activeSelectedCountries.length > 0 ? (
                        <Text style={styles.listHeaderTitle}>
                          Search results
                        </Text>
                      ) : null}
                    </View>
                  }
                  ListEmptyComponent={
                    <View style={styles.emptyState}>
                      <Text style={styles.stateText}>
                        No countries found for &apos;{searchQuery.trim()}&apos;.
                      </Text>
                    </View>
                  }
                  renderItem={({ item }) => (
                    <CountrySheetListItem
                      country={item}
                      selected={
                        selectionMode === 'multiple'
                          ? isCountrySelected(item, draftCountries)
                          : item.alpha2 === draftSingleCountry?.alpha2
                      }
                      onToggle={() => handleCountryToggle(item)}
                    />
                  )}
                />

                {selectionMode === 'multiple' ? (
                  <View
                    style={[
                      styles.footerBar,
                      { paddingBottom: footerSafePadding },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={handleConfirmMultiple}
                      disabled={draftCountries.length < minSelection}
                      style={[
                        styles.doneButton,
                        draftCountries.length < minSelection
                          ? styles.doneButtonDisabled
                          : styles.doneButtonEnabled,
                      ]}
                    >
                      <Text
                        style={[
                          styles.doneButtonText,
                          draftCountries.length < minSelection
                            ? styles.doneButtonTextDisabled
                            : styles.doneButtonTextEnabled,
                        ]}
                      >
                        {draftCountries.length < minSelection
                          ? `Select at least ${minSelection} ${minSelection === 1 ? 'country' : 'countries'}`
                          : `Done (${draftCountries.length} selected)`}
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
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
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetIconWrap: {
    width: HEADER_ICON_WRAP_SIZE,
    height: HEADER_ICON_WRAP_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: HEADER_ICON_WRAP_SIZE / 2,
    backgroundColor: '#F3F3F3',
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
  listHeader: {
    marginBottom: 12,
  },
  listHeaderTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8c95ac',
  },
  listHeaderHint: {
    marginTop: 4,
    fontSize: 12,
    color: '#a8b0c0',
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
    paddingHorizontal: 16,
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
  footerBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopColor: '#e8ecf5',
    backgroundColor: '#fff',
    paddingHorizontal: HORIZONTAL_GUTTER,
    paddingTop: 12,
  },
  doneButton: {
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 16,
  },
  doneButtonDisabled: {
    backgroundColor: '#d9e3f9',
  },
  doneButtonEnabled: {
    backgroundColor: '#386EFF',
  },
  doneButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  doneButtonTextDisabled: {
    color: '#8ea0cb',
  },
  doneButtonTextEnabled: {
    color: '#fff',
  },
});
