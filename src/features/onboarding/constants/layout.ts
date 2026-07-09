function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export const ONBOARDING_LAYOUT = {
  horizontalPadding: 16,
  verticalPadding: 16,
  titleToSubtitleGap: 12,
  /** Fixed gap from progress bar to title (or main content when title is hidden). */
  progressToTitleGap: 20,
  /** Gap between title/subtitle block and form content below. */
  titleToContentGap: 16,
  questionToOptionsGap: 48,
  compactContentTopGapTarget: 16,
  compactFooterTopGapTarget: 20,
  navToQuestionTarget: 20,
  optionsToFooterTarget: 56,
  footerBottomBreathingRoom: 32,
  contentMaxWidth: 420,
  /** Off-white canvas for checkout / summary flow screens */
  summaryScreenBackground: '#FBFBFB',
  /**
   * Destination carousel (step 3) — center card sizing.
   * Image assets should match `aspectRatio` (width ÷ height) so `cover` crops evenly.
   * Recommended export: 3:5 portrait, e.g. 1080×1800 px.
   */
  destinationCarousel: {
    /** Center card width — side cards peek at ~11% per edge on each screen */
    cardWidthRatio: 0.72,
    /** width ÷ height — export images as 3:5 portrait */
    aspectRatio: 3 / 5,
  },
} as const;

export function resolveOnboardingLayoutMetrics(screenHeight: number) {
  return {
    containerHorizontalPadding: ONBOARDING_LAYOUT.horizontalPadding,
    containerTopPadding: clamp(
      screenHeight * 0.018,
      12,
      ONBOARDING_LAYOUT.verticalPadding,
    ),
    navToQuestionGap: ONBOARDING_LAYOUT.progressToTitleGap,
    compactContentTopGap: ONBOARDING_LAYOUT.titleToContentGap,
    compactFooterTopGap: clamp(
      screenHeight * 0.028,
      16,
      ONBOARDING_LAYOUT.compactFooterTopGapTarget,
    ),
    optionsToFooterGap: clamp(
      screenHeight * 0.085,
      32,
      ONBOARDING_LAYOUT.optionsToFooterTarget,
    ),
    footerBottomGap: clamp(
      screenHeight * 0.04,
      16,
      ONBOARDING_LAYOUT.footerBottomBreathingRoom,
    ),
  };
}
