import { StyleSheet, View } from 'react-native';

import {
  ApplicationField,
  ApplicationPhoneField,
  ApplicationSectionCard,
  ApplicationSelectField,
  ApplicationTextField,
} from '@/features/application/components/application-form-fields';
import {
  CITY_OPTIONS,
  COUNTRY_OPTIONS,
} from '@/features/application/constants/application-form-options';

export type AccommodationContactValues = {
  name: string;
  address: string;
  city: string;
  country: string;
  phoneCode: string;
  phoneNumber: string;
  email: string;
};

export function createEmptyContactValues(): AccommodationContactValues {
  return {
    name: '',
    address: '',
    city: '',
    country: '',
    phoneCode: '+33',
    phoneNumber: '',
    email: '',
  };
}

type AccommodationContactFormProps = {
  icon: 'person-outline' | 'people-outline' | 'home-outline' | 'business';
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder?: string;
  values: AccommodationContactValues;
  onChange: (patch: Partial<AccommodationContactValues>) => void;
  showCityCountry?: boolean;
};

export function AccommodationContactForm({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  nameLabel,
  namePlaceholder = 'Full name',
  values,
  onChange,
  showCityCountry = true,
}: AccommodationContactFormProps) {
  return (
    <ApplicationSectionCard
      icon={icon}
      iconBg={iconBg}
      iconColor={iconColor}
      title={title}
      subtitle={subtitle}
    >
      <ApplicationField label={nameLabel} required>
        <ApplicationTextField
          placeholder={namePlaceholder}
          value={values.name}
          onChangeText={(name) => onChange({ name })}
        />
      </ApplicationField>
      <ApplicationField label="Address" required>
        <ApplicationTextField
          placeholder="Full Address"
          value={values.address}
          onChangeText={(address) => onChange({ address })}
        />
      </ApplicationField>

      {showCityCountry ? (
        <View style={styles.row}>
          <View style={styles.half}>
            <ApplicationField label="City" required>
              <ApplicationSelectField
                options={CITY_OPTIONS}
                placeholder="city"
                value={values.city}
                onChange={(city) => onChange({ city })}
              />
            </ApplicationField>
          </View>
          <View style={styles.half}>
            <ApplicationField label="Country" required>
              <ApplicationSelectField
                options={COUNTRY_OPTIONS}
                placeholder="Country"
                value={values.country}
                onChange={(country) => onChange({ country })}
              />
            </ApplicationField>
          </View>
        </View>
      ) : null}

      <ApplicationField label="Mobile Number" required>
        <ApplicationPhoneField
          phoneCode={values.phoneCode}
          phoneNumber={values.phoneNumber}
          onChangePhoneCode={(phoneCode) => onChange({ phoneCode })}
          onChangePhoneNumber={(phoneNumber) => onChange({ phoneNumber })}
        />
      </ApplicationField>
      <ApplicationField label="Email Address" required>
        <ApplicationTextField
          keyboardType="email-address"
          placeholder="Email"
          value={values.email}
          onChangeText={(email) => onChange({ email })}
        />
      </ApplicationField>
    </ApplicationSectionCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
});
