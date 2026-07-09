import { Minus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';

import {
  PROFILE_LIST_CARD_BORDER,
  ProfileListCard,
} from '@/features/profile/components/profile-list-card';
import type { FaqItem } from '@/features/profile/constants/helpData';
import { PROFILE_COLORS } from '@/features/profile/constants/profileTheme';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type FaqAccordionProps = {
  items: FaqItem[];
  flatBordered?: boolean;
  defaultExpandedId?: string | null;
};

export function FaqAccordion({
  items,
  flatBordered = false,
  defaultExpandedId = null,
}: FaqAccordionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    defaultExpandedId,
  );

  const toggleItem = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId((current) => (current === id ? null : id));
  };

  return (
    <ProfileListCard flatBordered={flatBordered}>
      {items.map((item, index) => {
        const expanded = expandedId === item.id;

        return (
          <View key={item.id}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => toggleItem(item.id)}
            >
              {({ pressed }) => (
                <View style={[styles.questionRow, pressed && styles.pressed]}>
                  <Text style={styles.question}>{item.question}</Text>
                  {expanded ? (
                    <Minus
                      color={PROFILE_COLORS.primary}
                      size={18}
                      strokeWidth={2.2}
                    />
                  ) : (
                    <Plus color="#111111" size={18} strokeWidth={2.2} />
                  )}
                </View>
              )}
            </Pressable>

            {expanded ? (
              <View style={styles.answerWrap}>
                <Text style={styles.answer}>{item.answer}</Text>
              </View>
            ) : null}

            {index < items.length - 1 ? (
              <View
                style={[
                  styles.insetDivider,
                  { backgroundColor: PROFILE_LIST_CARD_BORDER },
                ]}
              />
            ) : null}
          </View>
        );
      })}
    </ProfileListCard>
  );
}

const styles = StyleSheet.create({
  questionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  insetDivider: {
    height: 1,
    marginHorizontal: 16,
  },
  pressed: {
    backgroundColor: '#F8FAFF',
  },
  question: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    fontWeight: 'normal',
    color: PROFILE_COLORS.ink,
    lineHeight: 22,
  },
  answerWrap: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  answer: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'normal',
    color: PROFILE_COLORS.muted,
  },
});
