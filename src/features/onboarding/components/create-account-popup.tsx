import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { CreateAccountHeroIcon } from '@/features/onboarding/constants/onboardingAssets';

const GOOGLE_G_LOGO = require('../../../../assets/social/googleg_standard_color_48dp.png');

type CreateAccountPopupProps = {
  visible: boolean;
  onClose: () => void;
  onCreateAccount: () => void;
  onContinueWithGoogle: () => void;
  onSignIn: () => void;
};

export function CreateAccountPopup({
  visible,
  onClose,
  onCreateAccount,
  onContinueWithGoogle,
  onSignIn,
}: CreateAccountPopupProps) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - 40, 360);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.card, { width: cardWidth }]}
          onPress={(event) => event.stopPropagation()}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={18} color="#386EFF" />
          </Pressable>

          <View style={styles.heroWrap}>
            <CreateAccountHeroIcon height={109} width={165} />
          </View>

          <Text style={styles.title}>
            Create your account to start your visa journey
          </Text>
          <Text style={styles.subtitle}>
            Save your progress, track your application and get personalised
            support.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={onCreateAccount}
            style={styles.emailButton}
          >
            <Text style={styles.emailButtonText}>Create Account</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onContinueWithGoogle}
            style={styles.googleButton}
          >
            <Text style={styles.googleButtonText}>Continue with Google</Text>
            <Image
              accessibilityIgnoresInvertColors
              resizeMode="contain"
              source={GOOGLE_G_LOGO}
              style={styles.googleLogo}
            />
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerMuted}>Already have an account? </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onSignIn}
              hitSlop={8}
            >
              <Text style={styles.footerLink}>Sign In</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(26, 26, 46, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF3FF',
  },
  heroWrap: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  title: {
    fontSize: 20,
    lineHeight: 28,
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    marginBottom: 20,
  },
  emailButton: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#386EFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  emailButtonText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  googleButton: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  googleButtonText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  googleLogo: {
    width: 20,
    height: 20,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e8ecf5',
  },
  dividerText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  footerMuted: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  footerLink: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
