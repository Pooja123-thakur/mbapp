import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthModalStore } from '@/features/auth/stores/authModalStore';

type RequireAuthGateProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
};

function RequireAuthSkeleton() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.skeletonRoot, { paddingTop: insets.top + 24 }]}>
      <Skeleton width="72%" height={28} borderRadius={8} />
      <Skeleton
        width="90%"
        height={16}
        borderRadius={8}
        style={styles.skeletonLine}
      />
      <Skeleton
        width="100%"
        height={180}
        borderRadius={16}
        style={styles.skeletonCard}
      />
      <Skeleton width="100%" height={52} borderRadius={14} />
    </View>
  );
}

function RequireAuthPrompt({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const insets = useSafeAreaInsets();
  const openSignIn = useAuthModalStore((s) => s.openSignIn);
  const openSignUp = useAuthModalStore((s) => s.openSignUp);

  return (
    <View style={[styles.promptRoot, { paddingTop: insets.top + 32 }]}>
      <View style={styles.promptCard}>
        <Text style={styles.promptTitle}>{title}</Text>
        <Text style={styles.promptSubtitle}>{subtitle}</Text>
        <View style={styles.promptActions}>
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

export function RequireAuthGate({
  children,
  title = 'Sign in to continue',
  subtitle = 'Create an account or sign in to review your order and complete payment securely.',
}: RequireAuthGateProps) {
  const { hydrated, isSignedIn } = useAuthSession();

  if (!hydrated) {
    return <RequireAuthSkeleton />;
  }

  if (!isSignedIn) {
    return <RequireAuthPrompt title={title} subtitle={subtitle} />;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  skeletonRoot: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    paddingHorizontal: 20,
  },
  skeletonLine: {
    marginTop: 12,
    marginBottom: 24,
  },
  skeletonCard: {
    marginBottom: 16,
  },
  promptRoot: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    paddingHorizontal: 20,
  },
  promptCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 12,
  },
  promptTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  promptSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  promptActions: {
    marginTop: 8,
    gap: 10,
  },
});
