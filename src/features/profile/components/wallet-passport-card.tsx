import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { profilePrimaryGradient } from '@/features/profile/constants/profileLayout';
import type { WalletSummary } from '@/features/profile/constants/walletData';

const PASSPORT_ILLUSTRATION = require('../../../../assets/home/application-card/passport-flag-illustration.png');

type WalletPassportCardProps = {
  summary: WalletSummary;
};

function DottedGrid() {
  return (
    <Svg
      width="100%"
      height="100%"
      style={StyleSheet.absoluteFillObject}
      pointerEvents="none"
    >
      {Array.from({ length: 10 }, (_, index) => (
        <Line
          key={`h-${index}`}
          x1={0}
          y1={index * 18}
          x2="100%"
          y2={index * 18}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1}
          strokeDasharray="4 6"
        />
      ))}
    </Svg>
  );
}

export function WalletPassportCard({ summary }: WalletPassportCardProps) {
  return (
    <LinearGradient
      colors={[...profilePrimaryGradient]}
      end={{ x: 1, y: 0.5 }}
      start={{ x: 0, y: 0.5 }}
      style={styles.card}
    >
      <DottedGrid />

      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.label}>{summary.passportLabel}</Text>
          <Text style={styles.passportNumber}>
            {summary.maskedPassportNumber}
          </Text>

          <View style={styles.nextChargeBlock}>
            <Text style={styles.nextChargeLabel}>Next charge</Text>
            <Text style={styles.nextChargeValue}>
              {summary.nextChargeLabel}
            </Text>
          </View>
        </View>

        <View style={styles.illustrationWrap}>
          <Image
            accessibilityIgnoresInvertColors
            resizeMode="contain"
            source={PASSPORT_ILLUSTRATION}
            style={styles.illustration}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
    minHeight: 164,
    overflow: 'hidden',
    marginBottom: 14,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 128,
  },
  copy: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    minWidth: 0,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.9)',
  },
  passportNumber: {
    marginTop: 6,
    fontSize: 28,
    lineHeight: 34,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
    letterSpacing: 0.5,
  },
  nextChargeBlock: {
    marginTop: 16,
    gap: 4,
  },
  nextChargeLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.82)',
  },
  nextChargeValue: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
  illustrationWrap: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  illustration: {
    width: 84,
    height: 84,
  },
});
