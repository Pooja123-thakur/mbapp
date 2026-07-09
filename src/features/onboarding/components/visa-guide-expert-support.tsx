import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

const EXPERT_FEATURES = [
  'Personalised checklist & document guidance',
  'Expert document review before submission',
  'VFS appointment monitoring & booking',
  'Real-time application tracking',
  'Visa expert support via chat & email',
] as const;

export function VisaGuideExpertSupport() {
  return (
    <Animated.View entering={FadeIn.duration(280)} style={styles.container}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.diamondWrap}>
            <Ionicons name="diamond-outline" size={18} color="#fff" />
          </View>
          <Text style={styles.cardTitle}>Expert Visa Assistance</Text>
          <Text style={styles.cardSubtitle}>
            We take care of the process so you don{"'"}t have to.
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceCurrency}>$</Text>
            <Text style={styles.priceValue}>14</Text>
            <Text style={styles.priceSuffix}>/ person</Text>
          </View>
        </View>

        <View style={styles.featureList}>
          {EXPERT_FEATURES.map((feature) => (
            <View key={feature} style={styles.featureRow}>
              <View style={styles.checkWrap}>
                <Ionicons name="checkmark" size={14} color="#1f9d55" />
              </View>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}

          <View style={styles.featureRow}>
            <View style={styles.shieldWrap}>
              <Ionicons
                name="shield-checkmark-outline"
                size={16}
                color="#386EFF"
              />
            </View>
            <Text style={styles.featureText}>
              Your data is safe and confidential.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.disclaimerRow}>
        <Ionicons name="information-circle-outline" size={16} color="#8c95ac" />
        <Text style={styles.disclaimerText}>
          Embassy visa fee is paid separately at the time of appointment at the
          Visa center.
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 22,
  },
  card: {
    borderWidth: 1,
    borderColor: '#b8ccff',
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  cardHeader: {
    backgroundColor: '#386EFF',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
  },
  diamondWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  cardSubtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  priceRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  priceCurrency: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '700',
    color: '#fff',
  },
  priceSuffix: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.88)',
    marginBottom: 4,
  },
  featureList: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#e8f7ee',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  shieldWrap: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: '#1a1a2e',
  },
  disclaimerRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#8c95ac',
  },
});
