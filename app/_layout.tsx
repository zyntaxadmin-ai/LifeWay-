import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { getDatabase } from '@/db/client';
import { configureNotifications } from '@/services/notifications';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Button, Dialog, Screen, Text } from '@/ui/components';
import { appFonts } from '@/ui/fonts';
import { motion } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';
import { useDayClock } from '@/utils/useDayClock';

SplashScreen.preventAutoHideAsync().catch(() => undefined);
SplashScreen.setOptions({ duration: motion.fade, fade: true });
configureNotifications();

type DataState = 'loading' | 'ready' | 'failed';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const [data, setData] = useState<DataState>('loading');
  const loadSettings = useSettingsStore((state) => state.load);
  const { scheme, colors } = useTheme();
  useDayClock();
  const notice = useUiStore((state) => state.notice);
  const showNotice = useUiStore((state) => state.showNotice);

  const openData = useCallback(async () => {
    setData('loading');
    try {
      await loadSettings(await getDatabase());
      setData('ready');
    } catch {
      setData('failed');
    }
  }, [loadSettings]);

  useEffect(() => {
    void openData();
  }, [openData]);

  // If a font fails to load the system font is used, so the app still opens.
  const ready = (fontsLoaded || !!fontError) && data !== 'loading';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, [colors.background]);

  if (!ready) return null;

  const navigationTheme = {
    ...DefaultTheme,
    dark: scheme === 'dark',
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.divider,
      notification: colors.primary,
    },
  };

  return (
    <GestureHandlerRootView style={[styles.root, { backgroundColor: colors.background }]}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {data === 'failed' ? (
          <Screen
            edges={['top', 'left', 'right', 'bottom']}
            footer={<Button label="Try again" onPress={() => void openData()} />}
          >
            <Text>LifeWay could not open its data.</Text>
          </Screen>
        ) : (
          <BottomSheetModalProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'fade',
                contentStyle: { backgroundColor: colors.background },
              }}
            />
          </BottomSheetModalProvider>
        )}
        <Dialog
          visible={notice !== null}
          title={notice ?? ''}
          onClose={() => showNotice(null)}
          actions={[{ label: 'Close', onPress: () => showNotice(null) }]}
        />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
