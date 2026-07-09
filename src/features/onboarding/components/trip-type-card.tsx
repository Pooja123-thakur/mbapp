import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type TripTypeCardProps = {
  title: string;
  subtitle: string;
  selected: boolean;
  illustration: ReactNode;
  compact?: boolean;
  onPress: () => void;
};

export function TripTypeCard({
  title,
  subtitle,
  selected,
  illustration,
  compact = false,
  onPress,
}: TripTypeCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.card,
        compact && styles.cardCompact,
        selected ? styles.cardSelected : styles.cardDefault,
      ]}
    >
      <View style={styles.textWrap}>
        <Text
          style={[
            styles.title,
            selected ? styles.titleSelected : styles.titleDefault,
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.subtitle,
            selected ? styles.subtitleSelected : styles.subtitleDefault,
          ]}
        >
          {subtitle}
        </Text>
      </View>

      <View
        style={[
          styles.illustrationWrap,
          compact && styles.illustrationWrapCompact,
        ]}
        pointerEvents="none"
      >
        {illustration}
      </View>

      <View
        style={[
          styles.actionBadge,
          selected ? styles.actionBadgeSelected : styles.actionBadgeDefault,
        ]}
      >
        <Ionicons
          name="arrow-down"
          size={14}
          color={selected ? '#386EFF' : '#386EFF'}
          style={{ transform: [{ rotate: '-45deg' }] }}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 168,
    borderRadius: 18,
    borderWidth: 1,
    paddingTop: 14,
    paddingBottom: 0,
    overflow: 'hidden',
  },
  cardCompact: {
    minHeight: 132,
  },
  cardDefault: {
    borderColor: '#e3e8f4',
    backgroundColor: '#fff',
  },
  cardSelected: {
    borderColor: '#386EFF',
    backgroundColor: '#386EFF',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  textWrap: {
    paddingHorizontal: 14,
    zIndex: 1,
  },
  titleDefault: {
    color: '#1a1a2e',
  },
  titleSelected: {
    color: '#fff',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 14,
  },
  subtitleDefault: {
    color: '#8c95ac',
  },
  subtitleSelected: {
    color: 'rgba(255, 255, 255, 0.88)',
  },
  illustrationWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 94,
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    zIndex: 0,
  },
  illustrationWrapCompact: {
    height: 72,
  },
  actionBadge: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBadgeDefault: {
    backgroundColor: '#e8f0ff',
  },
  actionBadgeSelected: {
    backgroundColor: '#fff',
  },
});
