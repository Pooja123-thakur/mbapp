import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, type RefObject, useEffect, useRef } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import {
  ONBOARDING_LAYOUT,
  resolveOnboardingLayoutMetrics,
} from '@/features/onboarding/constants/layout';
import { cn } from '@/lib/cn';

// ---------------------------------------------------------------------------
// ProgressSegments
// Each step gets its own independent segment. Only the active segment
// animates its fill; completed segments stay fully filled; future segments
// stay empty. This avoids the "single growing bar" appearance of the old
// single-width-fraction approach.
// ---------------------------------------------------------------------------
const SEGMENT_HEIGHT = 6;
const SEGMENT_GAP = 6;
const INACTIVE_COLOR = '#E1E9FF';
const ACTIVE_COLOR = '#386EFF';
const COMPLETED_COLOR = '#1f9d55';

function ProgressSegment({
  state,
  color,
}: {
  state: 'completed' | 'active' | 'inactive';
  color: string;
}) {
  const fillAnim = useRef(
    new Animated.Value(state === 'completed' ? 1 : 0),
  ).current;

  useEffect(() => {
    if (state === 'active') {
      fillAnim.setValue(0);
      Animated.timing(fillAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: false,
      }).start();
    } else if (state === 'completed') {
      fillAnim.setValue(1);
    } else {
      fillAnim.setValue(0);
    }
  }, [state, fillAnim]);

  const fillWidth = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={{
        flex: 1,
        height: SEGMENT_HEIGHT,
        borderRadius: 999,
        overflow: 'hidden',
        backgroundColor: INACTIVE_COLOR,
      }}
    >
      <Animated.View
        style={{
          height: '100%',
          width: fillWidth,
          backgroundColor: color,
          borderRadius: 999,
        }}
      />
    </View>
  );
}

function ProgressSegments({
  currentStep,
  totalSteps,
  progressColor,
}: {
  currentStep: number;
  totalSteps: number;
  progressColor: string;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: SEGMENT_GAP }}>
      {Array.from({ length: totalSteps }).map((_, i) => {
        const state =
          currentStep >= totalSteps
            ? 'completed'
            : i < currentStep - 1
              ? 'completed'
              : i === currentStep - 1
                ? 'active'
                : 'inactive';
        return <ProgressSegment key={i} state={state} color={progressColor} />;
      })}
    </View>
  );
}

export type OnboardingShellProps = {
  title: string;
  subtitle?: ReactNode;
  titleClassName?: string;
  subtitleClassName?: string;
  stepLabel?: string;
  stepLabelColor?: string;
  progressColor?: string;
  /** Which step is currently active (1-based). Renders a segmented progress indicator when provided alongside totalSteps. */
  currentStep?: number;
  /** Total number of steps. */
  totalSteps?: number;
  onBack?: () => void;
  onSkip?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  contentTopGap?: number;
  /** Renders the footer in a sticky bar below the scroll area (like checkout screens). */
  footerPinnedToBottom?: boolean;
  /** Space between the main content and footer CTA. Defaults to a compact gap on form screens. */
  footerTopGap?: number;
  skipLabel?: string;
  /**
   * When true, the footer is rendered OUTSIDE the ScrollView in a sticky bar
   * above the keyboard. Use this on any screen with a text input so the CTA
   * stays reachable while the keyboard is open.
   */
  keyboardAvoiding?: boolean;
  scrollRef?: RefObject<ScrollView | null>;
  /** Screen canvas color. Defaults to white. */
  backgroundColor?: string;
  /** Optional style overrides for the sticky footer container. */
  footerContainerStyle?: StyleProp<ViewStyle>;
};

export function OnboardingShell({
  title,
  subtitle,
  titleClassName,
  subtitleClassName,
  stepLabel,
  stepLabelColor,
  progressColor,
  currentStep,
  totalSteps,
  onBack,
  onSkip,
  children,
  footer,
  className,
  contentTopGap,
  footerPinnedToBottom = false,
  footerTopGap,
  skipLabel = 'Skip',
  keyboardAvoiding = false,
  scrollRef,
  backgroundColor = '#FFFFFF',
  footerContainerStyle,
}: OnboardingShellProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    containerHorizontalPadding,
    containerTopPadding,
    navToQuestionGap,
    optionsToFooterGap,
    footerBottomGap,
    compactFooterTopGap,
    compactContentTopGap,
  } = resolveOnboardingLayoutMetrics(height);

  const resolvedContentTopGap = contentTopGap ?? compactContentTopGap;
  const resolvedFooterTopGap =
    footerTopGap ??
    (footerPinnedToBottom ? optionsToFooterGap : compactFooterTopGap);
  const hasTitle = title.trim().length > 0;
  const resolvedStepLabelColor =
    stepLabelColor ??
    (currentStep != null && totalSteps != null && currentStep >= totalSteps
      ? COMPLETED_COLOR
      : '#386EFF');
  const resolvedProgressColor =
    progressColor ??
    (currentStep != null && totalSteps != null && currentStep >= totalSteps
      ? COMPLETED_COLOR
      : ACTIVE_COLOR);

  const useStickyFooter = Boolean(
    footer && footerPinnedToBottom && !keyboardAvoiding,
  );

  const stickyFooterBar = footer ? (
    <View
      style={[
        {
          paddingHorizontal: containerHorizontalPadding,
          paddingTop: 14,
          paddingBottom:
            insets.bottom > 0 ? insets.bottom + 8 : footerBottomGap,
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e8ecf5',
        },
        footerContainerStyle,
      ]}
    >
      {footer}
    </View>
  ) : null;

  // -------------------------------------------------------------------------
  // Shared inner content – rendered inside the scroll view for both modes
  // -------------------------------------------------------------------------
  const navAndContent = (
    <View
      className={cn('flex-1', className)}
      style={{
        paddingHorizontal: containerHorizontalPadding,
        paddingTop: containerTopPadding,
      }}
    >
      {/* Nav: back + skip */}
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={onBack}
          className="h-10 w-10 items-center justify-center rounded-full bg-[#eef2ff]"
        >
          <Ionicons name="arrow-back" size={18} color="#5b6bff" />
        </Pressable>

        {onSkip ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            hitSlop={10}
            onPress={onSkip}
            className="py-2"
          >
            <Text className="text-sm font-medium text-ink-muted">
              {skipLabel}
            </Text>
          </Pressable>
        ) : (
          <View className="w-10" />
        )}
      </View>

      {stepLabel || (currentStep != null && totalSteps != null) ? (
        <View style={{ marginTop: 12 }}>
          {stepLabel ? (
            <Text
              className="mb-2 text-sm font-semibold"
              style={{ color: resolvedStepLabelColor }}
            >
              {stepLabel}
            </Text>
          ) : null}
          {currentStep != null && totalSteps != null ? (
            <ProgressSegments
              currentStep={currentStep}
              totalSteps={totalSteps}
              progressColor={resolvedProgressColor}
            />
          ) : null}
        </View>
      ) : null}

      <View style={{ height: navToQuestionGap }} />

      <View className="flex-1 items-center">
        <View
          className="flex-1 w-full"
          style={{ maxWidth: ONBOARDING_LAYOUT.contentMaxWidth }}
        >
          {hasTitle ? (
            <View>
              <Text
                className={cn(
                  'text-[28px] font-semibold leading-9 text-black',
                  titleClassName,
                )}
              >
                {title}
              </Text>
              {subtitle ? (
                <View
                  style={{ marginTop: ONBOARDING_LAYOUT.titleToSubtitleGap }}
                >
                  {typeof subtitle === 'string' ? (
                    <Text
                      className={cn(
                        'text-[16px] leading-[30px] text-[#737780]',
                        subtitleClassName,
                      )}
                    >
                      {subtitle}
                    </Text>
                  ) : (
                    subtitle
                  )}
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={{ marginTop: hasTitle ? resolvedContentTopGap : 0 }}>
            {children}
          </View>

          {/* Inline footer — hidden when sticky footer is active */}
          {!keyboardAvoiding && !useStickyFooter && footer ? (
            <View
              style={{
                paddingTop: resolvedFooterTopGap,
                paddingBottom: footerBottomGap,
              }}
            >
              {footer}
            </View>
          ) : null}
          {keyboardAvoiding ? <View style={{ height: 16 }} /> : null}
        </View>
      </View>
    </View>
  );

  // -------------------------------------------------------------------------
  // Keyboard-avoiding mode: footer is a sticky bar OUTSIDE the ScrollView
  // so it stays above the keyboard and never scrolls out of view.
  // -------------------------------------------------------------------------
  if (keyboardAvoiding) {
    return (
      <SafeAreaView
        className="flex-1"
        style={{ backgroundColor }}
        edges={['top', 'left', 'right']}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            ref={scrollRef}
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1 }}
          >
            {navAndContent}
          </ScrollView>

          {footer ? stickyFooterBar : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  if (useStickyFooter) {
    return (
      <SafeAreaView
        className="flex-1"
        style={{ backgroundColor }}
        edges={['top', 'left', 'right']}
      >
        <View style={{ flex: 1 }}>
          <ScrollView
            ref={scrollRef}
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 16 }}
          >
            {navAndContent}
          </ScrollView>
          {stickyFooterBar}
        </View>
      </SafeAreaView>
    );
  }

  // -------------------------------------------------------------------------
  // Default mode: existing layout (footer inside scroll, optional pinned spacer)
  // -------------------------------------------------------------------------
  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor }}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        ref={scrollRef}
        bounces={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {navAndContent}
      </ScrollView>
    </SafeAreaView>
  );
}
