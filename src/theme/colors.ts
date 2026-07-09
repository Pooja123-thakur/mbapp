/** Matches Tailwind `ink.description` — placeholders on light surfaces */
export const inkDescription = '#A1A4AA';

/** Error text on white/light fields — ~5:1 contrast (WCAG AA for normal text) */
export const formErrorForeground = '#b91c1c';

export const palette = {
  light: {
    background: '#ffffff',
    surface: '#f4f4f5',
    border: '#e4e4e7',
    text: '#09090b',
    muted: '#71717a',
    primary: '#386eff',
    danger: '#dc2626',
  },
  dark: {
    background: '#09090b',
    surface: '#18181b',
    border: '#27272a',
    text: '#fafafa',
    muted: '#a1a1aa',
    primary: '#386eff',
    danger: '#f87171',
  },
} as const;

export type ColorSchemeName = keyof typeof palette;
