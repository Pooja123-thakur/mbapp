import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { type ColorSchemeName, palette } from '@/theme/colors';

type ThemeContextValue = {
  colorScheme: ColorSchemeName;
  colors: (typeof palette)[ColorSchemeName];
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const colorScheme: ColorSchemeName =
    systemScheme === 'dark' ? 'dark' : 'light';

  const value = useMemo(
    () => ({
      colorScheme,
      colors: palette[colorScheme],
    }),
    [colorScheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
