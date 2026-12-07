import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSettingsStore } from '@/store/settingsStore';
import { Text } from '@/ui/components';
import { useTheme } from '@/ui/useTheme';
import { useAppState } from '@/utils/useAppState';

const KEY = 'lifeline-privacy';

/**
 * Hides the app in the list of recent apps. The system flag also blocks
 * screenshots. As a fallback, an opaque cover is drawn whenever the app is not
 * in the foreground. Mount once, at the root.
 */
export function PrivacyCover() {
  const { colors } = useTheme();
  const hide = useSettingsStore((state) => state.settings.hide_in_recents);
  const appState = useAppState();

  useEffect(() => {
    const change = hide
      ? ScreenCapture.preventScreenCaptureAsync(KEY)
      : ScreenCapture.allowScreenCaptureAsync(KEY);
    change.catch(() => undefined);
  }, [hide]);

  if (!hide || appState === 'active') return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.cover, { backgroundColor: colors.deep }]}>
      <Text variant="screenTitle" color="onPrimary">
        Life Line
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { alignItems: 'center', justifyContent: 'center' },
});
