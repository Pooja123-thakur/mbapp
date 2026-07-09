import { Bell, ClockArrowUp, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { scaleSlotsSize } from '@/features/slots/constants/slotsLayout';

type SlotAlertsStatsRowProps = {
  activeAlerts: number;
  lastCheckedLabel: string;
  monitoringLabel: string;
};

function LastCheckedValue({ label, width }: { label: string; width: number }) {
  const slashIndex = label.indexOf('/');
  const primary = slashIndex >= 0 ? label.slice(0, slashIndex) : label;
  const suffix = slashIndex >= 0 ? label.slice(slashIndex) : '';
  const fontSize = scaleSlotsSize(width, 16);

  return (
    <Text style={{ fontSize, textAlign: 'center' }}>
      <Text style={styles.statValue}>{primary}</Text>
      {suffix ? <Text style={styles.statValueSuffix}>{suffix}</Text> : null}
    </Text>
  );
}

export function SlotAlertsStatsRow({
  activeAlerts,
  lastCheckedLabel,
  monitoringLabel,
}: SlotAlertsStatsRowProps) {
  const { width } = useWindowDimensions();

  return (
    <View
      style={[styles.container, { paddingVertical: scaleSlotsSize(width, 14) }]}
    >
      <View style={styles.statItem}>
        <View
          style={[
            styles.statIconWrap,
            {
              width: scaleSlotsSize(width, 36),
              height: scaleSlotsSize(width, 36),
              borderRadius: scaleSlotsSize(width, 18),
              backgroundColor: '#EEF2FF',
            },
          ]}
        >
          <Bell
            color="#386EFF"
            size={scaleSlotsSize(width, 16)}
            strokeWidth={2}
          />
        </View>
        <Text
          style={[styles.statLabel, { fontSize: scaleSlotsSize(width, 11) }]}
        >
          Active alert
        </Text>
        <Text
          style={[styles.statValue, { fontSize: scaleSlotsSize(width, 16) }]}
        >
          {String(activeAlerts)}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.statItem}>
        <View
          style={[
            styles.statIconWrap,
            {
              width: scaleSlotsSize(width, 36),
              height: scaleSlotsSize(width, 36),
              borderRadius: scaleSlotsSize(width, 18),
              backgroundColor: '#EEF2FF',
            },
          ]}
        >
          <ClockArrowUp
            color="#386EFF"
            size={scaleSlotsSize(width, 16)}
            strokeWidth={2}
          />
        </View>
        <Text
          style={[styles.statLabel, { fontSize: scaleSlotsSize(width, 11) }]}
        >
          Last Checked
        </Text>
        <LastCheckedValue label={lastCheckedLabel} width={width} />
      </View>

      <View style={styles.divider} />

      <View style={styles.statItem}>
        <View
          style={[
            styles.statIconWrap,
            {
              width: scaleSlotsSize(width, 36),
              height: scaleSlotsSize(width, 36),
              borderRadius: scaleSlotsSize(width, 18),
              backgroundColor: '#E8F7EE',
            },
          ]}
        >
          <ShieldCheck
            color="#1f9d55"
            size={scaleSlotsSize(width, 16)}
            strokeWidth={2}
          />
        </View>
        <Text
          style={[styles.statLabel, { fontSize: scaleSlotsSize(width, 11) }]}
        >
          Monitoring
        </Text>
        <Text
          style={[styles.statValue, { fontSize: scaleSlotsSize(width, 16) }]}
        >
          {monitoringLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8ECF5',
    backgroundColor: '#fff',
  },
  statItem: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    gap: 6,
  },
  statIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statLabel: {
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  statValue: {
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  statValueSuffix: {
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  divider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: '#E8ECF5',
    marginVertical: 8,
  },
});
