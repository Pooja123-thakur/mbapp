import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ProfileUserHeroSkeleton } from '@/features/profile/components/profile-user-hero-skeleton';

type ProfileUserHeroProps = {
  fullName: string;
  email: string;
  phoneNumber?: string | null;
};

function getInitials(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 1).toUpperCase();
  }
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`.toUpperCase();
}

export function ProfileUserHero({
  fullName,
  email,
  phoneNumber,
}: ProfileUserHeroProps) {
  return (
    <View style={styles.container}>
      <View style={styles.avatarInitials}>
        <Text style={styles.initialsText}>{getInitials(fullName)}</Text>
      </View>

      <Text style={styles.name}>{fullName}</Text>
      <Text style={styles.email}>{email}</Text>
      {phoneNumber ? <Text style={styles.phone}>{phoneNumber}</Text> : null}
    </View>
  );
}

type ProfileUserHeroStateProps = {
  isLoading: boolean;
  isError: boolean;
  fullName?: string;
  email?: string;
  phoneNumber?: string | null;
  onRetry?: () => void;
};

export function ProfileUserHeroState({
  isLoading,
  isError,
  fullName,
  email,
  phoneNumber,
  onRetry,
}: ProfileUserHeroStateProps) {
  if (isLoading) {
    return <ProfileUserHeroSkeleton />;
  }

  if (isError || !fullName || !email) {
    return (
      <View style={styles.errorWrap}>
        <Text style={styles.errorTitle}>Could not load profile</Text>
        <Text style={styles.errorText}>
          Check your connection and try again.
        </Text>
        {onRetry ? (
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={styles.retry}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <ProfileUserHero
      email={email}
      fullName={fullName}
      phoneNumber={phoneNumber}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 24,
  },
  avatarInitials: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#E1E9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  initialsText: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  name: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
    marginBottom: 4,
    textAlign: 'center',
  },
  email: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    textAlign: 'center',
  },
  phone: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    textAlign: 'center',
  },
  errorWrap: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: 12,
    gap: 8,
  },
  errorTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  errorText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
    textAlign: 'center',
  },
  retry: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  retryText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
