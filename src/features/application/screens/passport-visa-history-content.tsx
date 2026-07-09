import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ApplicationField,
  ApplicationSectionCard,
  ApplicationSelectField,
  ApplicationTextField,
  ApplicationYesNoToggle,
} from '@/features/application/components/application-form-fields';
import { DATE_OPTIONS } from '@/features/application/constants/application-form-options';

const PASSPORT_ROWS = [
  { label: 'Document Type', value: 'Ordinary Passport' },
  { label: 'Passport Number', value: 'K1234567' },
  { label: 'Issuing Country', value: 'India' },
  { label: 'Issuing Authority', value: 'Regional Passport Office' },
  { label: 'Issue Date', value: '22 Aug 2018' },
  { label: 'Expiry Date', value: '21 Aug 2028' },
] as const;

export function PassportVisaHistoryContent() {
  const [resideAbroad, setResideAbroad] = useState(true);
  const [fingerprintsCollected, setFingerprintsCollected] = useState(true);
  const [refusedVisa, setRefusedVisa] = useState(true);
  const [overstayed, setOverstayed] = useState(true);
  const [otherPermit, setOtherPermit] = useState(true);

  return (
    <View style={styles.wrap}>
      <Text style={styles.pageTitle}>Visa History</Text>
      <Text style={styles.pageSubtitle}>
        Review your captured passport and answer your Schengen visa history.
      </Text>

      <View style={styles.passportCard}>
        <View style={styles.passportHeader}>
          <View style={styles.passportHeaderLeft}>
            <View style={styles.passportIcon}>
              <Ionicons name="checkmark-circle" size={18} color="#22A06B" />
            </View>
            <View>
              <Text style={styles.passportTitle}>Passport Information</Text>
              <Text style={styles.passportSubtitle}>
                Captured from uploaded passport
              </Text>
            </View>
          </View>
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark" size={12} color="#fff" />
            <Text style={styles.verifiedText}>VERIFIED</Text>
          </View>
        </View>

        {PASSPORT_ROWS.map((row) => (
          <View key={row.label} style={styles.passportRow}>
            <Text style={styles.passportLabel}>{row.label}</Text>
            <Text style={styles.passportValue}>{row.value}</Text>
          </View>
        ))}

        <Pressable accessibilityRole="button" style={styles.editLink}>
          <Ionicons name="create-outline" size={14} color="#22A06B" />
          <Text style={styles.editLinkText}>Edit Passport Details</Text>
        </Pressable>
      </View>

      <ApplicationSectionCard
        icon="time-outline"
        iconBg="#FFF4E8"
        iconColor="#E67E22"
        title="Schengen Visa History"
        subtitle="Answer all questions accurately — this forms part of your official application."
      >
        <ApplicationField
          label="Do you reside in a country other than your nationality?"
          required
        >
          <ApplicationYesNoToggle
            onChange={setResideAbroad}
            value={resideAbroad}
          />
        </ApplicationField>

        <View style={styles.nestedPanel}>
          <ApplicationField label="Visa Number" required>
            <ApplicationTextField placeholder="Previous Visa Number" />
          </ApplicationField>
          <View style={styles.row}>
            <View style={styles.half}>
              <ApplicationField label="Valid From" required>
                <ApplicationSelectField
                  options={DATE_OPTIONS}
                  placeholder="Entry Date"
                />
              </ApplicationField>
            </View>
            <View style={styles.half}>
              <ApplicationField label="Valid To" required>
                <ApplicationSelectField
                  options={DATE_OPTIONS}
                  placeholder="Expiry Date"
                />
              </ApplicationField>
            </View>
          </View>
        </View>

        <ApplicationField
          label="Have your fingerprints been collected for a Schengen visa before?"
          required
        >
          <ApplicationYesNoToggle
            onChange={setFingerprintsCollected}
            value={fingerprintsCollected}
          />
        </ApplicationField>

        {fingerprintsCollected ? (
          <View style={styles.nestedPanel}>
            <ApplicationField label="Collection Date" required>
              <ApplicationSelectField
                options={DATE_OPTIONS}
                placeholder="dd-mm-yyyy"
              />
            </ApplicationField>
          </View>
        ) : null}

        <ApplicationField label="Have you ever been refused a visa?" required>
          <ApplicationYesNoToggle
            onChange={setRefusedVisa}
            value={refusedVisa}
          />
        </ApplicationField>

        {refusedVisa ? (
          <View style={styles.nestedPanel}>
            <ApplicationField label="Please provide details" required>
              <ApplicationTextField
                multiline
                placeholder="Which Country when & reason if you know"
              />
            </ApplicationField>
          </View>
        ) : null}

        <ApplicationField label="Have you ever overstayed a visa?" required>
          <ApplicationYesNoToggle onChange={setOverstayed} value={overstayed} />
        </ApplicationField>

        {overstayed ? (
          <View style={styles.nestedPanel}>
            <ApplicationField label="Please provide details" required>
              <ApplicationTextField
                multiline
                placeholder="Which Country when & reason if you know"
              />
            </ApplicationField>
          </View>
        ) : null}

        <ApplicationField
          label="Do you currently hold another valid visa or residence permit?"
          required
        >
          <ApplicationYesNoToggle
            onChange={setOtherPermit}
            value={otherPermit}
          />
        </ApplicationField>

        {otherPermit ? (
          <View style={styles.nestedPanel}>
            <ApplicationField label="Please provide details" required>
              <ApplicationTextField
                multiline
                placeholder="Country, type, and expiry date"
              />
            </ApplicationField>
          </View>
        ) : null}
      </ApplicationSectionCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  pageTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pageSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  passportCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#B7E4C7',
    backgroundColor: '#F3FBF6',
    padding: 14,
    gap: 10,
  },
  passportHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  passportHeaderLeft: {
    flexDirection: 'row',
    gap: 10,
    flex: 1,
  },
  passportIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passportTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  passportSubtitle: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    backgroundColor: '#22A06B',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  verifiedText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
  },
  passportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#dcefe3',
    paddingTop: 8,
  },
  passportLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#5c6478',
    flex: 1,
  },
  passportValue: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
    flex: 1,
    textAlign: 'right',
  },
  editLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  editLinkText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#22A06B',
  },
  nestedPanel: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#f7f9fc',
    padding: 12,
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
});
