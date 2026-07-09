import { Ionicons } from '@expo/vector-icons';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import type { OrderBreakdownLine } from '@/features/onboarding/constants/travelServices';

type OrderBreakdownModalProps = {
  visible: boolean;
  total: number;
  lines: OrderBreakdownLine[];
  onClose: () => void;
};

export function OrderBreakdownModal({
  visible,
  total,
  lines,
  onClose,
}: OrderBreakdownModalProps) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - 48, 360);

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
            <Ionicons name="close" size={18} color="#5b6bff" />
          </Pressable>

          <View style={styles.headerRow}>
            <View style={styles.totalBlock}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>
                ${total.toLocaleString('en-US')}
              </Text>
            </View>
            <Text style={styles.breakdownLink}>View Breakdown</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.lines}>
            {lines.map((line) => (
              <View key={line.label} style={styles.lineRow}>
                <Text style={styles.lineLabel}>{line.label}</Text>
                {line.amount === 'free' ? (
                  <Text style={styles.lineFree}>FREE</Text>
                ) : (
                  <Text style={styles.lineAmount}>
                    ${line.amount.toLocaleString('en-US')}
                  </Text>
                )}
              </View>
            ))}
          </View>

          <Text style={styles.taxNote}>All prices are inclusive of taxes</Text>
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
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingRight: 36,
    gap: 12,
  },
  totalBlock: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 13,
    color: '#8c95ac',
  },
  totalValue: {
    marginTop: 4,
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  breakdownLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#386EFF',
    paddingBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#e8ecf5',
    marginVertical: 16,
  },
  lines: {
    gap: 14,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  lineLabel: {
    flex: 1,
    fontSize: 14,
    color: '#5c6478',
  },
  lineAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  lineFree: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f9d55',
  },
  taxNote: {
    marginTop: 18,
    fontSize: 11,
    color: '#8c95ac',
    textAlign: 'center',
  },
});
