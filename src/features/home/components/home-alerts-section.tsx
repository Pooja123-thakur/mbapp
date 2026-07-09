import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { HomeIcon } from '@/features/home/components/home-icon';
import type { HomeAlertItem } from '@/features/home/types/homeDashboard';

type HomeAlertsSectionProps = {
  alerts: HomeAlertItem[];
  onPressViewAll?: () => void;
};

export function HomeAlertsSection({
  alerts,
  onPressViewAll,
}: HomeAlertsSectionProps) {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Important Alerts</Text>
        <Pressable accessibilityRole="button" onPress={onPressViewAll}>
          <Text style={styles.link}>View All {'>'}</Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        {alerts.map((alert) => (
          <HomeAlertCard key={alert.id} alert={alert} />
        ))}
      </View>
    </View>
  );
}

function HomeAlertCard({ alert }: { alert: HomeAlertItem }) {
  if (alert.type === 'appointment') {
    return (
      <View style={styles.card}>
        <View style={styles.appointmentHeader}>
          <Text style={styles.appointmentScheduleLabel}>
            {alert.scheduleLabel}
          </Text>
          <Text style={styles.appointmentScheduleValue}>
            {alert.scheduleValue}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          style={styles.appointmentBody}
          onPress={() => toast.info('Appointment details coming soon.')}
        >
          <View style={[styles.iconWrap, styles.iconWrapOrange]}>
            <HomeIcon name="calendar" size={22} />
          </View>
          <View style={styles.cardCopy}>
            <Text numberOfLines={1} style={styles.cardTitle}>
              {alert.title}
            </Text>
            <Text numberOfLines={1} style={styles.cardSubtitle}>
              {alert.subtitle}
            </Text>
            {alert.location ? (
              <Text
                ellipsizeMode="tail"
                numberOfLines={1}
                style={styles.cardMeta}
              >
                {alert.location}
              </Text>
            ) : null}
          </View>
          <View style={styles.chevronWrap}>
            <Ionicons name="chevron-forward" size={16} color="#111111" />
          </View>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.uploadCard}>
      <View style={[styles.iconWrap, styles.iconWrapPink]}>
        <HomeIcon name="passport-upload" size={22} />
      </View>
      <View style={styles.cardCopy}>
        <Text numberOfLines={1} style={styles.cardTitle}>
          {alert.title}
        </Text>
        <Text
          ellipsizeMode="tail"
          numberOfLines={2}
          style={styles.cardSubtitle}
        >
          {alert.subtitle}
        </Text>
      </View>
      {alert.actionLabel ? (
        <Pressable
          accessibilityRole="button"
          style={styles.uploadButton}
          onPress={() => toast.info('Upload flow coming soon.')}
        >
          <Text numberOfLines={1} style={styles.uploadButtonText}>
            {alert.actionLabel}
          </Text>
          <HomeIcon color="#fff" name="upload-action" size={14} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  link: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
  list: {
    gap: 12,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF0E5',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  appointmentScheduleLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  appointmentScheduleValue: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    fontWeight: 'normal',
    color: '#5c6478',
  },
  appointmentBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  uploadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapOrange: {
    backgroundColor: '#FFF4E8',
  },
  iconWrapPink: {
    backgroundColor: '#FFEDEC',
  },
  cardCopy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  cardSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  cardMeta: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  chevronWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#eef3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
    borderRadius: 10,
    backgroundColor: '#386EFF',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  uploadButtonText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#fff',
    flexShrink: 1,
  },
});
