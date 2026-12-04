import { useColorScheme } from 'react-native';

import { useSettingsStore } from '@/store/settingsStore';

import { darkTheme, lightTheme, type Theme } from './theme';

export function useTheme(): Theme {
  const preference = useSettingsStore((state) => state.settings.theme);
  const system = useColorScheme();
  const scheme = preference === 'system' ? system : preference;
  return scheme === 'dark' ? darkTheme : lightTheme;
}
