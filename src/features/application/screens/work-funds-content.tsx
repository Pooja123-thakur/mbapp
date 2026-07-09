import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ApplicationChipGroup,
  ApplicationField,
  ApplicationPhoneField,
  ApplicationSectionCard,
  ApplicationSegmentedControl,
  ApplicationSelectField,
  ApplicationTextField,
} from '@/features/application/components/application-form-fields';
import {
  EMPLOYMENT_STATUS_OPTIONS,
  RELATIONSHIP_OPTIONS,
} from '@/features/application/constants/application-form-options';

const FUNDING_OPTIONS = ['Self', 'Sponsor', 'Shared'] as const;
const SUBSISTENCE_OPTIONS = [
  'Cash',
  'Credit Card',
  'Travellers Cheques',
  'Prepaid Accom...',
  'Prepaid Transport',
  'other',
] as const;
const SPONSOR_SUBSISTENCE_OPTIONS = [
  'All Expenses',
  'Accomodation',
  'Transport only',
  'Partial',
] as const;

type FundingSource = (typeof FUNDING_OPTIONS)[number];

export function WorkFundsContent() {
  const [fundingSource, setFundingSource] = useState<FundingSource>('Sponsor');
  const [subsistence, setSubsistence] = useState<string[]>(['Cash']);
  const [sponsorSubsistence, setSponsorSubsistence] = useState<string[]>([
    'All Expenses',
  ]);

  const showSponsorSection =
    fundingSource === 'Sponsor' || fundingSource === 'Shared';

  const toggleSubsistence = (option: string) => {
    setSubsistence((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
  };

  const toggleSponsorSubsistence = (option: string) => {
    setSponsorSubsistence([option]);
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.pageTitle}>Works & Funds</Text>
      <Text style={styles.pageSubtitle}>
        Tell us about your employment and how your trip will be funded.
      </Text>

      <ApplicationSectionCard
        icon="briefcase-outline"
        iconBg="#EEF3FF"
        iconColor="#386EFF"
        title="Employment"
        subtitle="Your current occupation and employer details."
      >
        <ApplicationField label="Current Occupation" required>
          <ApplicationTextField placeholder="e.g. Software Engineers" />
        </ApplicationField>
        <ApplicationField label="Employment Status" required>
          <ApplicationSelectField
            options={EMPLOYMENT_STATUS_OPTIONS}
            placeholder="Employed"
          />
        </ApplicationField>

        <View style={styles.nestedPanel}>
          <ApplicationField label="Company Name" required>
            <ApplicationTextField placeholder="Employer Or company name" />
          </ApplicationField>
          <ApplicationField label="Company Address" required>
            <ApplicationTextField placeholder="Full address" />
          </ApplicationField>
          <ApplicationField label="Email Address" required>
            <ApplicationTextField placeholder="Email" />
          </ApplicationField>
          <ApplicationField label="Mobile Number" required>
            <ApplicationPhoneField />
          </ApplicationField>
        </View>
      </ApplicationSectionCard>

      <ApplicationSectionCard
        icon="time-outline"
        iconBg="#FFF4E8"
        iconColor="#E67E22"
        title="Funding Source"
        subtitle="How will your trip and living costs be covered?"
      >
        <ApplicationField label="Who will fund this trip?" required>
          <ApplicationSegmentedControl
            options={FUNDING_OPTIONS.map((option) => ({
              label: option,
              value: option,
            }))}
            value={fundingSource}
            onChange={setFundingSource}
          />
        </ApplicationField>

        <ApplicationField label="Means of Subsistence">
          <ApplicationChipGroup
            options={SUBSISTENCE_OPTIONS}
            selected={subsistence}
            onToggle={toggleSubsistence}
          />
        </ApplicationField>
      </ApplicationSectionCard>

      {showSponsorSection ? (
        <ApplicationSectionCard
          icon="person-outline"
          iconBg="#EEF3FF"
          iconColor="#386EFF"
          title="Sponsor Information"
          subtitle="Details of the person or organisation sponsoring your trip."
        >
          <ApplicationField label="Sponsor Name" required>
            <ApplicationTextField placeholder="Full name" />
          </ApplicationField>
          <ApplicationField label="Relationship to Applicant" required>
            <ApplicationSelectField
              options={RELATIONSHIP_OPTIONS}
              placeholder="Select your relationship"
            />
          </ApplicationField>
          <ApplicationField label="Address" required>
            <ApplicationTextField placeholder="Full Address" />
          </ApplicationField>
          <ApplicationField label="Email Address" required>
            <ApplicationTextField placeholder="Email" />
          </ApplicationField>
          <ApplicationField label="Mobile Number" required>
            <ApplicationPhoneField />
          </ApplicationField>
          <ApplicationField label="Means of Subsistence" required>
            <ApplicationChipGroup
              options={SPONSOR_SUBSISTENCE_OPTIONS}
              selected={sponsorSubsistence}
              onToggle={toggleSponsorSubsistence}
            />
          </ApplicationField>
        </ApplicationSectionCard>
      ) : null}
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
  nestedPanel: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#f7f9fc',
    padding: 12,
    gap: 14,
  },
});
