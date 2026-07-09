export const SLOTS_DESIGN_WIDTH = 375;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function scaleSlotsSize(screenWidth: number, size: number) {
  const scaled = (screenWidth / SLOTS_DESIGN_WIDTH) * size;
  return Math.round(clamp(scaled, size * 0.88, size * 1.12));
}

export function resolveSlotsHorizontalPadding(screenWidth: number) {
  return scaleSlotsSize(screenWidth, 16);
}

export function resolveSlotsGridGap(screenWidth: number) {
  return scaleSlotsSize(screenWidth, 12);
}

export function resolveSlotsSectionGap(screenWidth: number) {
  return scaleSlotsSize(screenWidth, 16);
}

export function resolveSlotsGridColumns(screenWidth: number) {
  if (screenWidth >= 768) {
    return 3;
  }

  return 2;
}

export function resolveSlotsCardWidth(
  screenWidth: number,
  columns: number,
  horizontalPadding: number,
  gridGap: number,
) {
  return (
    (screenWidth - horizontalPadding * 2 - gridGap * (columns - 1)) / columns
  );
}

/** Space below scroll content so the last card clears the tab bar. */
export function resolveSlotsScrollBottomPadding(
  screenWidth: number,
  _bottomInset: number,
) {
  // Tab scenes already render above the bottom tab bar; only a small tail gap is needed.
  return scaleSlotsSize(screenWidth, 12);
}

export function resolveSlotsListGap(screenWidth: number) {
  return scaleSlotsSize(screenWidth, 10);
}

/** Max height cap for the filters sheet on very small screens. */
export function resolveSlotsFiltersSheetMaxHeight(
  screenHeight: number,
  bottomInset: number,
) {
  return Math.round((screenHeight - bottomInset) * 0.88);
}
