import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/ui/toast';
import {
  ApplicationField,
  ApplicationPreviewCard,
  ApplicationSectionCard,
  ApplicationTextField,
} from '@/features/application/components/application-form-fields';

const TRIP_PREVIEW_SECTIONS = [
  {
    icon: 'calendar-outline' as const,
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Appointment Information',
    lines: ['14 jul 2026, 10:30AM', 'VFS Global, New Delhi'],
  },
  {
    icon: 'airplane-outline' as const,
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Visa Request',
    lines: ['Visa Type : Short Stay (c)', 'Entry: Single'],
  },
  {
    icon: 'briefcase-outline' as const,
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Travel Purpose',
    lines: ['Visa Type : Short Stay (c)'],
  },
  {
    icon: 'map-outline' as const,
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Destination',
    lines: [
      'Main Destination : France (Schengen)',
      'First Country of Entry: France',
      'Other Countries : Italy, Spain',
    ],
  },
  {
    icon: 'calendar' as const,
    iconBg: '#EEF3FF',
    iconColor: '#386EFF',
    title: 'Travel Dates',
    lines: ['Entry Date : 14Jul 20206', 'Exit Date : 28 Jul 20206 (15 days)'],
  },
] as const;

export function TripDetailsContent() {
  const [stayProject, setStayProject] = useState('');
  const [travelNotes, setTravelNotes] = useState('');

  return (
    <View style={styles.wrap}>
      <Text style={styles.pageTitle}>Trip Details Preview</Text>
      <Text style={styles.pageSubtitle}>
        Review your travel plan and details before continuing.
      </Text>

      <View style={styles.previewList}>
        {TRIP_PREVIEW_SECTIONS.map((section) => (
          <ApplicationPreviewCard
            key={section.title}
            icon={section.icon}
            iconBg={section.iconBg}
            iconColor={section.iconColor}
            lines={section.lines}
            title={section.title}
            onPressEdit={() => toast.info('Edit coming soon.')}
          />
        ))}
      </View>

      <ApplicationSectionCard
        icon="wallet-outline"
        iconBg="#EEF3FF"
        iconColor="#386EFF"
        title="Additional Information"
        subtitle="Any other relevant details about your stay or project."
      >
        <ApplicationField
          helper="Eg: Conference, internship, research"
          label="Other Stay project"
        >
          <ApplicationTextField
            placeholder="Optional"
            value={stayProject}
            onChangeText={setStayProject}
          />
        </ApplicationField>
        <ApplicationField helper="Optional" label="Additional Travel Notes">
          <ApplicationTextField
            multiline
            placeholder="Any additional information relevant to your trip"
            value={travelNotes}
            onChangeText={setTravelNotes}
          />
        </ApplicationField>
      </ApplicationSectionCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  pageTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
  pageSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: '#8c95ac',
  },
  previewList: {
    gap: 10,
  },
});
