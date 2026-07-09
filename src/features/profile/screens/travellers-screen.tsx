import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { PlusCircle, Users } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { ProfileDetailScreenLayout } from '@/features/profile/components/profile-detail-screen-layout';
import { TravellerBottomSheet } from '@/features/profile/components/traveller-bottom-sheet';
import { TravellerCard } from '@/features/profile/components/traveller-card';
import { profilePrimaryGradient } from '@/features/profile/constants/profileLayout';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';
import {
  type SavedTraveller,
  useSavedTravellersStore,
} from '@/features/profile/store/savedTravellersStore';

export function TravellersScreen() {
  const router = useRouter();
  const travellers = useSavedTravellersStore((s) => s.travellers);
  const addTraveller = useSavedTravellersStore((s) => s.addTraveller);
  const updateTraveller = useSavedTravellersStore((s) => s.updateTraveller);

  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetMode, setSheetMode] = useState<'add' | 'edit'>('add');
  const [editingTravellerId, setEditingTravellerId] = useState<string | null>(
    null,
  );

  const editingTraveller = useMemo(
    () => travellers.find((item) => item.id === editingTravellerId) ?? null,
    [editingTravellerId, travellers],
  );

  const openAddSheet = () => {
    setSheetMode('add');
    setEditingTravellerId(null);
    setSheetVisible(true);
  };

  const openEditSheet = (traveller: SavedTraveller) => {
    setSheetMode('edit');
    setEditingTravellerId(traveller.id);
    setSheetVisible(true);
  };

  const closeSheet = () => {
    setSheetVisible(false);
    setEditingTravellerId(null);
  };

  return (
    <>
      <ProfileDetailScreenLayout
        title="Travellers"
        onPressBack={() => router.back()}
        scrollable={false}
      >
        <LinearGradient
          colors={[...profilePrimaryGradient]}
          end={{ x: 1, y: 0.5 }}
          start={{ x: 0, y: 0.5 }}
          style={styles.banner}
        >
          <View style={styles.bannerIconWrap}>
            <Users color={PROFILE_COLORS.primary} size={22} strokeWidth={2.2} />
          </View>
          <View style={styles.bannerCopy}>
            <Text style={styles.bannerTitle}>Who&apos;s Traveling</Text>
            <Text style={styles.bannerSubtitle}>
              Add all travellers included in this visa application before
              continuing.
            </Text>
          </View>
        </LinearGradient>

        <Text style={styles.sectionTitle}>
          Travellers ({travellers.length})
        </Text>

        <FlatList
          data={travellers}
          keyExtractor={(item) => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TravellerCard
              traveller={item}
              onPressEdit={() => openEditSheet(item)}
            />
          )}
          ListFooterComponent={
            <Pressable accessibilityRole="button" onPress={openAddSheet}>
              {({ pressed }) => (
                <View
                  style={[styles.addButton, pressed && styles.addButtonPressed]}
                >
                  <PlusCircle
                    color={PROFILE_COLORS.primary}
                    size={18}
                    strokeWidth={2.1}
                  />
                  <Text style={styles.addButtonText}>
                    Add another traveller
                  </Text>
                </View>
              )}
            </Pressable>
          }
        />
      </ProfileDetailScreenLayout>

      <TravellerBottomSheet
        visible={sheetVisible}
        mode={sheetMode}
        traveller={editingTraveller}
        onClose={closeSheet}
        onSave={(values) => {
          if (sheetMode === 'edit' && editingTravellerId) {
            updateTraveller(editingTravellerId, values);
            toast.success('Traveller details updated successfully.');
            return;
          }

          addTraveller(values);
          toast.success('Traveller added successfully.');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 18,
  },
  bannerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bannerCopy: {
    flex: 1,
    gap: 6,
    paddingTop: 2,
  },
  bannerTitle: {
    fontSize: 17,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
  },
  bannerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.92)',
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
    marginBottom: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 12,
    paddingBottom: 24,
    flexGrow: 1,
  },
  addButton: {
    minHeight: 54,
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: '#8EB0FF',
    borderRadius: 16,
    backgroundColor: '#EDF1FB',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  addButtonPressed: {
    opacity: 0.88,
  },
  addButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.primary,
  },
});
