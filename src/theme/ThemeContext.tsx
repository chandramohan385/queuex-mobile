import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import type { OrderStatus } from '../types';

const light = {
  dark: false,
  background: '#F3F5F7',
  surface: '#FFFFFF',
  text: '#14202B',
  muted: '#566573',
  border: '#D9DFE5',
  primary: '#0B5CAD',
  onPrimary: '#FFFFFF',
  danger: '#B3261E',
  status: {
    QUEUED: '#8A5A00',
    PROCESSING: '#0B5CAD',
    READY: '#1B7A3D',
    COMPLETED: '#566573',
    CANCELLED: '#B3261E',
  } as Record<OrderStatus, string>,
};

const dark: typeof light = {
  dark: true,
  background: '#0F161D',
  surface: '#1A242E',
  text: '#EAF0F5',
  muted: '#9DADBB',
  border: '#2F3D4A',
  primary: '#7DB8F2',
  onPrimary: '#0A1A2A',
  danger: '#FF9B93',
  status: {
    QUEUED: '#F2C265',
    PROCESSING: '#7DB8F2',
    READY: '#7FD69B',
    COMPLETED: '#9DADBB',
    CANCELLED: '#FF9B93',
  },
};

export type Theme = typeof light;

const ThemeContext = createContext<Theme>(light);

/** Follows the phone's light/dark setting and shares the colours through Context. */
export function ThemeProvider({ children }: PropsWithChildren) {
  const scheme = useColorScheme();
  const theme = useMemo(() => (scheme === 'dark' ? dark : light), [scheme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
