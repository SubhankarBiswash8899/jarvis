/**
 * JARVIS brand palette and theme tokens.
 *
 * Only the four approved brand colours are used. Muted values are alpha
 * variants of those colours so no additional hues are introduced.
 */

export const palette = {
  background: '#F0EFE0',
  accent: '#83D7EA',
  secondary: '#4688BD',
  primaryDark: '#304B8E',
} as const;

export type ThemeMode = 'light' | 'dark';

export type Theme = {
  mode: ThemeMode;
  isDark: boolean;
  background: string;
  text: string;
  accent: string;
  secondary: string;
  muted: string;
  border: string;
  panel: string;
  panelStrong: string;
  onAccent: string;
  success: string;
  warning: string;
  danger: string;
};

const lightTheme: Theme = {
  mode: 'light',
  isDark: false,
  background: palette.background,
  text: palette.primaryDark,
  accent: palette.accent,
  secondary: palette.secondary,
  muted: 'rgba(48, 75, 142, 0.66)',
  border: 'rgba(48, 75, 142, 0.18)',
  panel: 'rgba(48, 75, 142, 0.05)',
  panelStrong: 'rgba(48, 75, 142, 0.1)',
  onAccent: palette.primaryDark,
  success: palette.secondary,
  warning: 'rgba(70, 136, 189, 0.82)',
  danger: palette.primaryDark,
};

const darkTheme: Theme = {
  mode: 'dark',
  isDark: true,
  background: palette.primaryDark,
  text: palette.background,
  accent: palette.accent,
  secondary: palette.secondary,
  muted: 'rgba(240, 239, 224, 0.68)',
  border: 'rgba(131, 215, 234, 0.26)',
  panel: 'rgba(240, 239, 224, 0.06)',
  panelStrong: 'rgba(240, 239, 224, 0.12)',
  onAccent: palette.primaryDark,
  success: palette.accent,
  warning: 'rgba(131, 215, 234, 0.82)',
  danger: palette.background,
};

export function getTheme(mode: string | null | undefined): Theme {
  return mode === 'dark' ? darkTheme : lightTheme;
}

export function resolveThemeMode(
  preference: 'system' | ThemeMode,
  systemMode: string | null | undefined,
): ThemeMode {
  if (preference === 'system') {
    return systemMode === 'dark' ? 'dark' : 'light';
  }
  return preference;
}
