import { Bell, ClockArrowUp, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { scaleSlotsSize } from '@/features/slots/constants/slotsLayout';

type AlertDetailStatsRowProps = {
  startedOnLabel: string;
  expiresOnLabel: string;
  monitoringLabel: string;
};

export function AlertDetailStatsRow({
  startedOnLabel,
  expiresOnLabel,
  monitoringLabel,
}: AlertDetailStatsRowProps) {
  const { width } = useWindowDimensions();
  const iconWrapSize = scaleSlotsSize(width, 36);
  const iconSize = scaleSlotsSize(width, 16);
  const labelSize = scaleSlotsSize(width, 11);
  const valueSize = scaleSlotsSize(width, 13);

  return (
    <View
      style={[styles.container, { paddingVertical: scaleSlotsSize(width, 14) }]}
    >
      <View style={styles.statItem}>
        <View
          style={[
            styles.statIconWrap,
            {
              width: iconWrapSize,
              height: iconWrapSize,
              borderRadius: iconWrapSize / 2,
            },
          ]}
        >
          <Bell color="#386EFF" size={iconSize} strokeWidth={2} />
        </View>
        <Text style={[styles.statLabel, { fontSize: labelSize }]}>
          Started on
        </Text>
        <Text
          style={[styles.statValue, { fontSize: valueSize }]}
          numberOfLines={2}
        >
          {startedOnLabel}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.statItem}>
        <View
          style={[
            styles.statIconWrap,
            {
              width: iconWrapSize,
              height: iconWrapSize,
              borderRadius: iconWrapSize / 2,
            },
          ]}
        >
          <ClockArrowUp color="#386EFF" size={iconSize} strokeWidth={2} />
        </View>
        <Text style={[styles.statLabel, { fontSize: labelSize }]}>
          Expire on
        </Text>
        <Text
          style={[styles.statValue, { fontSize: valueSize }]}
          numberOfLines={2}
        >
          {expiresOnLabel}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.statItem}>
        <View
          style={[
            styles.statIconWrap,
            styles.statIconWrapGreen,
            {
              width: iconWrapSize,
              height: iconWrapSize,
              borderRadius: iconWrapSize / 2,
            },
          ]}
        >
          <ShieldCheck color="#1f9d55" size={iconSize} strokeWidth={2} />
        </View>
        <Text style={[styles.statLabel, { fontSize: labelSize }]}>
          Monitoring
        </Text>
        <Text style={[styles.statValue, { fontSize: valueSize }]}>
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
    paddingHorizontal: 4,
    gap: 6,
  },
  statIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    flexShrink: 0,
  },
  statIconWrapGreen: {
    backgroundColor: '#E8F7EE',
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
  divider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: '#E8ECF5',
    marginVertical: 8,
  },
});
