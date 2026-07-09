export const HOME_DESIGN_WIDTH = 375;

export function scaleHomeSize(screenWidth: number, size: number) {
  return Math.round((screenWidth / HOME_DESIGN_WIDTH) * size);
}

export function resolveHomeHorizontalPadding(screenWidth: number) {
  return scaleHomeSize(screenWidth, 16);
}

export function resolveHomeSectionGap(screenWidth: number) {
  return scaleHomeSize(screenWidth, 24);
}
