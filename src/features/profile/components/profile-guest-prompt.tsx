import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

export function ProfileGuestPrompt() {
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const openSignUp = useAuthModalStore((s) => s.openSignUp);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Sign in to your account</Text>
        <Text style={styles.subtitle}>
          Access your bookings, documents, payments, and saved travellers after
          you sign in.
        </Text>

        <View style={styles.actions}>
          <Button
            label="Sign In"
            variant="primary"
            onPress={() => openSignIn({ stayOnScreen: true })}
          />
          <Button
            label="Create Account"
            variant="outline"
            onPress={() => openSignUp({ stayOnScreen: true })}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  actions: {
    marginTop: 8,
    gap: 10,
  },
});
