import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { FocusStatusBar } from '@/components/ui/focus-status-bar';
import { toast } from '@/components/ui/toast';
import { HomeIcon } from '@/features/home/components/home-icon';
import { HomeLottieIllustration } from '@/features/home/components/home-lottie-illustration';
import { APPOINTMENT_CHECKLIST_CONTENT } from '@/features/home/constants/appointmentChecklistData';
import type {
  AppointmentChecklistBringDocument,
  AppointmentChecklistPreparedDocument,
} from '@/features/home/types/appointmentChecklist';

function ReadinessRing({ percent }: { percent: number }) {
  const size = 88;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <View style={styles.ringWrap}>
      <Svg height={size} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke="#e8ecf5"
          strokeWidth={stroke}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke="#386EFF"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth={stroke}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={styles.ringPercent}>{percent}%</Text>
        <Text style={styles.ringLabel}>READY</Text>
      </View>
    </View>
  );
}

function PreparedDocumentRow({
  document,
  isLast,
  onDownload,
}: {
  document: AppointmentChecklistPreparedDocument;
  isLast: boolean;
  onDownload: () => void;
}) {
  return (
    <View style={[styles.preparedRow, !isLast && styles.preparedRowBorder]}>
      <View style={styles.preparedIconWrap}>
        <HomeIcon name={document.icon} size={22} />
      </View>
      <View style={styles.preparedCopy}>
        <View style={styles.preparedTitleRow}>
          <Text numberOfLines={1} style={styles.preparedTitle}>
            {document.title}
          </Text>
          <View style={styles.readyBadge}>
            <Text style={styles.readyBadgeText}>Ready</Text>
          </View>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onDownload}
        style={styles.downloadButton}
      >
        <Ionicons color="#386EFF" name="download-outline" size={14} />
        <Text style={styles.downloadButtonText}>Download</Text>
      </Pressable>
    </View>
  );
}

function BringDocumentRow({
  document,
  checked,
  isLast,
  onToggle,
}: {
  document: AppointmentChecklistBringDocument;
  checked: boolean;
  isLast: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={[styles.bringRow, !isLast && styles.bringRowBorder]}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked ? <Ionicons color="#fff" name="checkmark" size={14} /> : null}
      </View>
      <View style={styles.bringCopy}>
        <Text style={[styles.bringTitle, checked && styles.bringTitleChecked]}>
          {document.title}
        </Text>
        {document.badge ? (
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{document.badge}</Text>
          </View>
        ) : null}
      </View>
      <Ionicons color="#111111" name="chevron-forward" size={16} />
    </Pressable>
  );
}

export function AppointmentChecklistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const content = APPOINTMENT_CHECKLIST_CONTENT;

  const initialChecked = useMemo(
    () =>
      Object.fromEntries(
        content.bringDocuments.map((item) => [
          item.id,
          Boolean(item.initiallyChecked),
        ]),
      ),
    [content.bringDocuments],
  );

  const [checkedItems, setCheckedItems] =
    useState<Record<string, boolean>>(initialChecked);

  const toggleItem = (id: string) => {
    setCheckedItems((current) => ({
      ...current,
      [id]: !current[id],
    }));
  };

  const handleDownload = (title: string) => {
    toast.success(`${title} download started.`);
  };

  return (
    <View style={styles.root}>
      <FocusStatusBar style="dark" />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons color="#1a1a2e" name="chevron-back" size={20} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle}>Visa Appointment Checklist</Text>
          <Text style={styles.headerSubtitle}>
            {content.appointmentDaysLabel}
          </Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        bounces
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.card}>
          <ReadinessRing percent={content.readyPercent} />
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>{content.statusTitle}</Text>
            <Text style={styles.statusSubtitle}>
              {content.documentsPreparedLabel}
            </Text>
            <View style={styles.progressBadge}>
              <Text style={styles.progressBadgeText}>
                {content.progressBadgeLabel}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.appointmentGrid}>
            <View style={styles.appointmentColumn}>
              <View style={styles.detailRow}>
                <View style={styles.detailIconWrap}>
                  <HomeIcon name="appointment-date" size={20} />
                </View>
                <View style={styles.detailCopy}>
                  <Text style={styles.detailLabel}>Appointment Date</Text>
                  <Text style={styles.detailValue}>
                    {content.appointmentDate}
                  </Text>
                  <Text style={styles.detailMeta}>
                    {content.appointmentTime}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.appointmentDivider} />
            <View style={styles.appointmentColumn}>
              <View style={styles.detailRow}>
                <View style={styles.detailIconWrap}>
                  <HomeIcon name="appointment-location" size={20} />
                </View>
                <View style={styles.detailCopy}>
                  <Text style={styles.detailLabel}>Visa Center</Text>
                  <Text style={styles.detailValue}>
                    {content.visaCenterName}
                  </Text>
                  <Text style={styles.detailMeta}>
                    {content.visaCenterLocation}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Documents We Prepared For You
            </Text>
            <View style={styles.sectionBadge}>
              <Text style={styles.sectionBadgeText}>
                {content.preparedDocuments.length}
              </Text>
            </View>
          </View>
          <Text style={styles.sectionSubtitle}>
            These documents are ready to download and print.
          </Text>
          <View style={styles.listCard}>
            {content.preparedDocuments.map((document, index) => (
              <PreparedDocumentRow
                key={document.id}
                document={document}
                isLast={index === content.preparedDocuments.length - 1}
                onDownload={() => handleDownload(document.title)}
              />
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                toast.success('Downloading all prepared documents.')
              }
              style={styles.downloadAllButton}
            >
              <Ionicons color="#386EFF" name="download-outline" size={16} />
              <Text style={styles.downloadAllButtonText}>Download All</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Document You Need to Bring</Text>
            <View style={styles.sectionBadge}>
              <Text style={styles.sectionBadgeText}>
                {content.bringDocuments.length}
              </Text>
            </View>
          </View>
          <Text style={styles.sectionSubtitle}>
            Please bring original documents and photocopies as required.
          </Text>
          <View style={styles.listCard}>
            {content.bringDocuments.map((document, index) => (
              <BringDocumentRow
                key={document.id}
                checked={Boolean(checkedItems[document.id])}
                document={document}
                isLast={index === content.bringDocuments.length - 1}
                onToggle={() => toggleItem(document.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.whyCard}>
          <View style={styles.whyGlowTop} />
          <View style={styles.whyGlowBottom} />
          <View style={styles.whyCopy}>
            <Text style={styles.whyTitle}>{content.whyChecklistTitle}</Text>
            <Text style={styles.whyDescription}>
              {content.whyChecklistDescription}
            </Text>
          </View>
          <View style={styles.whyIllustration}>
            <HomeLottieIllustration
              animation="taskChecklist"
              contentScale={1.15}
              height={88}
              width={88}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FBFBFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: '#f5f7fc',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E1E9FF7D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#6B7280',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 16,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  ringWrap: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPercent: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    lineHeight: 24,
  },
  ringLabel: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#8c95ac',
    letterSpacing: 0.4,
  },
  statusCopy: {
    flex: 1,
    gap: 6,
  },
  statusTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  statusSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  progressBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#E8F8EF',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  progressBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  appointmentGrid: {
    flex: 1,
    flexDirection: 'row',
  },
  appointmentColumn: {
    flex: 1,
    minWidth: 0,
  },
  appointmentDivider: {
    width: 1,
    backgroundColor: '#e8ecf5',
    marginHorizontal: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  detailCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  detailIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EEF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#737780',
  },
  detailValue: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  detailMeta: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#737780',
  },
  section: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  sectionBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#386EFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  sectionBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#737780',
    lineHeight: 17,
  },
  listCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  preparedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  preparedRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f6',
  },
  preparedIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EEF3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  preparedCopy: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  preparedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  preparedTitle: {
    flexShrink: 1,
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  readyBadge: {
    flexShrink: 0,
    borderRadius: 999,
    backgroundColor: '#E8F8EF',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  readyBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#b8ccff',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexShrink: 0,
  },
  downloadButtonText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  downloadAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    margin: 14,
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#b8ccff',
    backgroundColor: '#fff',
    paddingVertical: 12,
  },
  downloadAllButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  bringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  bringRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f6',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#d5dbe8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    borderColor: '#22A06B',
    backgroundColor: '#22A06B',
  },
  bringCopy: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  bringTitle: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#1a1a2e',
    flexShrink: 1,
  },
  bringTitleChecked: {
    color: '#22A06B',
    fontFamily: 'Inter_600SemiBold',
  },
  typeBadge: {
    borderRadius: 999,
    backgroundColor: '#FFF4E8',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typeBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#E67E22',
  },
  whyCard: {
    overflow: 'hidden',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    paddingTop: 16,
    paddingLeft: 16,
    paddingRight: 12,
    paddingBottom: 8,
    marginTop: 4,
    minHeight: 120,
  },
  whyGlowTop: {
    position: 'absolute',
    top: -30,
    left: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EEF3FF',
  },
  whyGlowBottom: {
    position: 'absolute',
    bottom: -24,
    right: -10,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#F3EEFF',
  },
  whyCopy: {
    gap: 6,
    paddingRight: 72,
    paddingBottom: 4,
  },
  whyTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  whyDescription: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#737780',
  },
  whyIllustration: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});
