import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { PaymentSummary } from '@/features/profile/constants/paymentData';
import { profilePrimaryGradient } from '@/features/profile/constants/profileLayout';

type PaymentSummaryCardProps = {
  summary: PaymentSummary;
};

function DecorativeLines() {
  return (
    <Svg
      width={160}
      height={160}
      viewBox="0 0 160 160"
      style={styles.decorative}
      pointerEvents="none"
    >
      {[0, 18, 36, 54].map((offset) => (
        <Path
          key={offset}
          d={`M${20 + offset} 0 C${70 + offset} 30, ${100 + offset} 70, ${130 + offset} 130`}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={2}
          fill="none"
        />
      ))}
    </Svg>
  );
}

export function PaymentSummaryCard({ summary }: PaymentSummaryCardProps) {
  return (
    <LinearGradient
      colors={[...profilePrimaryGradient]}
      end={{ x: 1, y: 0.5 }}
      start={{ x: 0, y: 0.5 }}
      style={styles.card}
    >
      <DecorativeLines />

      <Text style={styles.label}>Total Paid to date</Text>
      <Text style={styles.amount}>${summary.totalPaid.toFixed(1)}</Text>

      <View style={styles.nextChargeBlock}>
        <Text style={styles.nextChargeLabel}>Next charge</Text>
        <Text style={styles.nextChargeValue}>{summary.nextChargeLabel}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    minHeight: 148,
    overflow: 'hidden',
    marginBottom: 22,
  },
  decorative: {
    position: 'absolute',
    right: -20,
    top: -16,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.88)',
  },
  amount: {
    marginTop: 6,
    fontSize: 34,
    lineHeight: 40,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#fff',
  },
  nextChargeBlock: {
    marginTop: 18,
    gap: 4,
  },
  nextChargeLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.82)',
  },
  nextChargeValue: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
  },
});
