import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import { HomeIcon } from '@/features/home/components/home-icon';
import type { HomeServiceItem } from '@/features/home/types/homeDashboard';

type HomeServicesSectionProps = {
  services: HomeServiceItem[];
  onPressManageAll?: () => void;
};

export function HomeServicesSection({
  services,
  onPressManageAll,
}: HomeServicesSectionProps) {
  if (services.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Services</Text>
        <Pressable accessibilityRole="button" onPress={onPressManageAll}>
          <Text style={styles.link}>Manage All {'>'}</Text>
        </Pressable>
      </View>

      {services.map((service) => (
        <View key={service.id} style={styles.card}>
          <View style={styles.topRow}>
            <View style={styles.iconWrap}>
              <HomeIcon name="slot-alert" size={22} />
            </View>
            <View style={styles.copy}>
              <View style={styles.titleRow}>
                <Text style={styles.cardTitle}>{service.title}</Text>
                {service.isActive ? <View style={styles.statusDot} /> : null}
              </View>
              <Text style={styles.subtitle}>{service.subtitle}</Text>
            </View>
          </View>
          <View style={styles.footerRow}>
            <Text style={styles.lastChecked}>{service.lastCheckedLabel}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => toast.info('Service status coming soon.')}
            >
              <Text style={styles.statusLink}>View Status {'>'}</Text>
            </Pressable>
          </View>
        </View>
      ))}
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
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ecf5',
    backgroundColor: '#fff',
    padding: 14,
    gap: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#EAF8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1f9d55',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastChecked: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#a8b0c0',
  },
  statusLink: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: '#386EFF',
  },
});
