import { Text, View } from 'react-native';

import { PASSWORD_REQUIREMENTS } from '@/features/auth/utils/password-validation';
import { formErrorForeground } from '@/theme/colors';

export type PasswordRequirementsListProps = {
  password: string;
};

export function PasswordRequirementsList({
  password,
}: PasswordRequirementsListProps) {
  if (!password) {
    return null;
  }

  return (
    <View className="mt-2 gap-1">
      {PASSWORD_REQUIREMENTS.map((req) => {
        const met = req.test(password);
        return (
          <Text
            key={req.id}
            className="text-sm"
            style={{ color: met ? '#16a34a' : formErrorForeground }}
          >
            {met ? '✓ ' : '• '}
            {req.label}
          </Text>
        );
      })}
    </View>
  );
}
