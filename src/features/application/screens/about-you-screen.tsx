import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ApplicationField,
  ApplicationPhoneField,
  ApplicationSectionCard,
  ApplicationSelectField,
  ApplicationTextField,
  ApplicationYesNoToggle,
} from '@/features/application/components/application-form-fields';
import {
  CITY_OPTIONS,
  COUNTRY_OPTIONS,
  DATE_OPTIONS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  PERMIT_TYPE_OPTIONS,
} from '@/features/application/constants/application-form-options';

export function AboutYouScreen() {
  const [residesAbroad, setResidesAbroad] = useState(true);

  return (
    <View style={styles.wrap}>
      <Text style={styles.pageTitle}>About You</Text>
      <Text style={styles.pageSubtitle}>
        Please provide remaining personal information required by the embassy.
      </Text>

      <ApplicationSectionCard
        icon="person"
        iconBg="#EEF3FF"
        iconColor="#386EFF"
        title="Identity"
        subtitle="Enter your details exactly as they appear on your passport."
      >
        <ApplicationField label="Surname" required>
          <ApplicationTextField placeholder="Family name as in passport" />
        </ApplicationField>
        <ApplicationField
          helper="Leave blank if same as current surname"
          label="Surname At Birth"
        >
          <ApplicationTextField placeholder="Leave blank if same as current surname" />
        </ApplicationField>
        <ApplicationField label="First Name(s)" required>
          <ApplicationTextField placeholder="All given names as in passport" />
        </ApplicationField>
        <View style={styles.row}>
          <View style={styles.half}>
            <ApplicationField label="Gender" required>
              <ApplicationSelectField
                options={GENDER_OPTIONS}
                placeholder="Select Gender"
              />
            </ApplicationField>
          </View>
          <View style={styles.half}>
            <ApplicationField label="Marital Status" required>
              <ApplicationSelectField
                options={MARITAL_STATUS_OPTIONS}
                placeholder="Select your status"
              />
            </ApplicationField>
          </View>
        </View>
        <ApplicationField label="Date of Birth" required>
          <ApplicationSelectField
            options={DATE_OPTIONS}
            placeholder="Select your date"
          />
        </ApplicationField>
        <View style={styles.row}>
          <View style={styles.half}>
            <ApplicationField label="Place of Birth" required>
              <ApplicationSelectField
                options={CITY_OPTIONS}
                placeholder="Select City"
              />
            </ApplicationField>
          </View>
          <View style={styles.half}>
            <ApplicationField label="Country of Birth" required>
              <ApplicationSelectField
                options={COUNTRY_OPTIONS}
                placeholder="Select your Coun.."
              />
            </ApplicationField>
          </View>
        </View>
      </ApplicationSectionCard>

      <ApplicationSectionCard
        icon="globe-outline"
        iconBg="#E8F8EF"
        iconColor="#22A06B"
        title="Nationality"
        subtitle="Provide current and original nationality details."
      >
        <ApplicationField label="Currently Nationality" required>
          <ApplicationSelectField
            options={COUNTRY_OPTIONS}
            placeholder="Select your country"
          />
        </ApplicationField>
        <ApplicationField label="Nationality at Birth" required>
          <ApplicationSelectField
            options={COUNTRY_OPTIONS}
            placeholder="Select your country"
          />
        </ApplicationField>
        <ApplicationField
          helper="Optional — separate with commas"
          label="Other Nationalities"
        >
          <ApplicationTextField placeholder="e.g. British, Canadian" />
        </ApplicationField>
        <ApplicationField
          helper="If applicable in your country"
          label="National Identity Number"
        >
          <ApplicationTextField placeholder="ID number" />
        </ApplicationField>
      </ApplicationSectionCard>

      <ApplicationSectionCard
        icon="call-outline"
        iconBg="#FFF4E8"
        iconColor="#E67E22"
        title="Contact Information"
        subtitle="Your current residential address and contact details."
      >
        <ApplicationField label="Address" required>
          <ApplicationTextField placeholder="Street Address" />
        </ApplicationField>
        <View style={styles.row}>
          <View style={styles.half}>
            <ApplicationField label="Post Code" required>
              <ApplicationTextField placeholder="Post Code" />
            </ApplicationField>
          </View>
          <View style={styles.half}>
            <ApplicationField label="City" required>
              <ApplicationTextField placeholder="City" />
            </ApplicationField>
          </View>
        </View>
        <ApplicationField label="Country" required>
          <ApplicationSelectField
            options={COUNTRY_OPTIONS}
            placeholder="Select your country"
          />
        </ApplicationField>
        <ApplicationField label="Mobile Number" required>
          <ApplicationPhoneField />
        </ApplicationField>
        <ApplicationField label="Email Address" required>
          <ApplicationTextField placeholder="Email" />
        </ApplicationField>
      </ApplicationSectionCard>

      <ApplicationSectionCard
        icon="home-outline"
        iconBg="#F3EEFF"
        iconColor="#7C5CFC"
        title="Residence Information"
        subtitle="Do you currently live in a different country from your nationality?"
      >
        <ApplicationField
          label="Do you reside in a country other than your nationality?"
          required
        >
          <ApplicationYesNoToggle
            onChange={setResidesAbroad}
            value={residesAbroad}
          />
        </ApplicationField>

        {residesAbroad ? (
          <View style={styles.nestedPanel}>
            <ApplicationField label="Residence Permit Number" required>
              <ApplicationTextField placeholder="ID number" />
            </ApplicationField>
            <ApplicationField label="Permit Type" required>
              <ApplicationSelectField
                options={PERMIT_TYPE_OPTIONS}
                placeholder="Permit"
              />
            </ApplicationField>
            <View style={styles.row}>
              <View style={styles.half}>
                <ApplicationField label="Issue Date" required>
                  <ApplicationSelectField
                    options={DATE_OPTIONS}
                    placeholder="Entry Date"
                  />
                </ApplicationField>
              </View>
              <View style={styles.half}>
                <ApplicationField label="Expiry Date" required>
                  <ApplicationSelectField
                    options={DATE_OPTIONS}
                    placeholder="Expiry Date"
                  />
                </ApplicationField>
              </View>
            </View>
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
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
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
