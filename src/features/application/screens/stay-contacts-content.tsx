import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  AccommodationContactForm,
  type AccommodationContactValues,
  createEmptyContactValues,
} from '@/features/application/components/accommodation-contact-form';
import {
  ApplicationField,
  ApplicationOptionTile,
  ApplicationPhoneField,
  ApplicationSectionCard,
  ApplicationTextField,
  ApplicationYesNoToggle,
} from '@/features/application/components/application-form-fields';

const ACCOMMODATION_OPTIONS = [
  { id: 'hotel', icon: 'business-outline' as const, label: 'Hotel' },
  { id: 'host', icon: 'home-outline' as const, label: 'Host' },
  { id: 'family', icon: 'people-outline' as const, label: 'Family Member' },
  { id: 'organization', icon: 'business' as const, label: 'Organization' },
] as const;

const ACCOMMODATION_FORM_CONFIG = {
  hotel: {
    icon: 'person-outline' as const,
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Hotel Details',
    subtitle: 'Provide your confirmed hotel booking information.',
    nameLabel: 'Hotel Name',
    namePlaceholder: 'Full name',
    showCityCountry: true,
  },
  host: {
    icon: 'home-outline' as const,
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Host Details',
    subtitle: 'Provide details of your host during the stay.',
    nameLabel: 'Host Name',
    namePlaceholder: 'Full name',
    showCityCountry: true,
  },
  family: {
    icon: 'people-outline' as const,
    iconBg: '#E8F8EF',
    iconColor: '#22A06B',
    title: 'Family Member Details',
    subtitle: 'Provide details of the person you will be staying with.',
    nameLabel: 'Family Member Name',
    namePlaceholder: 'Full name',
    showCityCountry: true,
  },
  organization: {
    icon: 'business' as const,
    iconBg: '#FFF4E8',
    iconColor: '#E67E22',
    title: 'Organization Details',
    subtitle: 'Provide the organization that is hosting your visit.',
    nameLabel: 'Organization Name',
    namePlaceholder: 'Full name',
    showCityCountry: false,
  },
} as const;

type AccommodationType = (typeof ACCOMMODATION_OPTIONS)[number]['id'];

type GuarantorValues = {
  organizationName: string;
  address: string;
  phoneCode: string;
  phoneNumber: string;
  email: string;
};

function createEmptyGuarantorValues(): GuarantorValues {
  return {
    organizationName: '',
    address: '',
    phoneCode: '+33',
    phoneNumber: '',
    email: '',
  };
}

export function StayContactsContent() {
  const [accommodationType, setAccommodationType] =
    useState<AccommodationType>('hotel');
  const [hasGuarantor, setHasGuarantor] = useState(true);
  const [contactForms, setContactForms] = useState<
    Record<AccommodationType, AccommodationContactValues>
  >({
    hotel: createEmptyContactValues(),
    host: createEmptyContactValues(),
    family: createEmptyContactValues(),
    organization: createEmptyContactValues(),
  });
  const [guarantor, setGuarantor] = useState<GuarantorValues>(
    createEmptyGuarantorValues,
  );

  const activeConfig = ACCOMMODATION_FORM_CONFIG[accommodationType];
  const activeValues = contactForms[accommodationType];

  const updateContactForm = (patch: Partial<AccommodationContactValues>) => {
    setContactForms((current) => ({
      ...current,
      [accommodationType]: {
        ...current[accommodationType],
        ...patch,
      },
    }));
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.pageTitle}>Stays & Contacts</Text>
      <Text style={styles.pageSubtitle}>
        Where will you be staying and who are your contacts during the trip?
      </Text>

      <ApplicationSectionCard
        icon="briefcase-outline"
        iconBg="#EEF3FF"
        iconColor="#386EFF"
        title="Accommodation Type"
        subtitle="Select the type of accommodation for your stay."
      >
        <View style={styles.optionGrid}>
          <View style={styles.optionRow}>
            {ACCOMMODATION_OPTIONS.slice(0, 2).map((option) => (
              <ApplicationOptionTile
                key={option.id}
                icon={option.icon}
                label={option.label}
                selected={accommodationType === option.id}
                onPress={() => setAccommodationType(option.id)}
              />
            ))}
          </View>
          <View style={styles.optionRow}>
            {ACCOMMODATION_OPTIONS.slice(2).map((option) => (
              <ApplicationOptionTile
                key={option.id}
                icon={option.icon}
                label={option.label}
                selected={accommodationType === option.id}
                onPress={() => setAccommodationType(option.id)}
              />
            ))}
          </View>
        </View>
      </ApplicationSectionCard>

      <AccommodationContactForm
        icon={activeConfig.icon}
        iconBg={activeConfig.iconBg}
        iconColor={activeConfig.iconColor}
        nameLabel={activeConfig.nameLabel}
        namePlaceholder={activeConfig.namePlaceholder}
        showCityCountry={activeConfig.showCityCountry}
        subtitle={activeConfig.subtitle}
        title={activeConfig.title}
        values={activeValues}
        onChange={updateContactForm}
      />

      <ApplicationSectionCard
        icon="people-outline"
        iconBg="#F3EEFF"
        iconColor="#7C5CFC"
        title="Guarantor"
        subtitle="A guarantor vouches for your stay and living expenses."
      >
        <ApplicationField label="Is there a guarantor for this stay?" required>
          <ApplicationYesNoToggle
            onChange={setHasGuarantor}
            value={hasGuarantor}
          />
        </ApplicationField>

        {hasGuarantor ? (
          <View style={styles.nestedPanel}>
            <ApplicationField label="Organization Name" required>
              <ApplicationTextField
                placeholder="Full name"
                value={guarantor.organizationName}
                onChangeText={(organizationName) =>
                  setGuarantor((current) => ({ ...current, organizationName }))
                }
              />
            </ApplicationField>
            <ApplicationField label="Address" required>
              <ApplicationTextField
                placeholder="Full Address"
                value={guarantor.address}
                onChangeText={(address) =>
                  setGuarantor((current) => ({ ...current, address }))
                }
              />
            </ApplicationField>
            <ApplicationField label="Mobile Number" required>
              <ApplicationPhoneField
                phoneCode={guarantor.phoneCode}
                phoneNumber={guarantor.phoneNumber}
                onChangePhoneCode={(phoneCode) =>
                  setGuarantor((current) => ({ ...current, phoneCode }))
                }
                onChangePhoneNumber={(phoneNumber) =>
                  setGuarantor((current) => ({ ...current, phoneNumber }))
                }
              />
            </ApplicationField>
            <ApplicationField label="Email Address" required>
              <ApplicationTextField
                keyboardType="email-address"
                placeholder="Email"
                value={guarantor.email}
                onChangeText={(email) =>
                  setGuarantor((current) => ({ ...current, email }))
                }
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
  optionGrid: {
    gap: 10,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  nestedPanel: {
    gap: 14,
  },
});
