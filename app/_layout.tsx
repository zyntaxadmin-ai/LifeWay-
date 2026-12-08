import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';

import { getDatabase } from '@/db/client';
import { useNotificationWindow } from '@/features/notifications/useNotificationWindow';
import { LockGate } from '@/features/lock/LockGate';
import { PrivacyCover } from '@/features/lock/PrivacyCover';
import { useAuraSettlement } from '@/features/rank/useAuraSettlement';
import { configureNotifications } from '@/services/notifications';
import { hasPin } from '@/services/security';
import { useLockStore } from '@/store/lockStore';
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
  const reduceMotion = useReducedMotion();
  useDayClock();
  useAuraSettlement();
  const locked = useLockStore((state) => state.appLocked);
  const notice = useUiStore((state) => state.notice);
  const showNotice = useUiStore((state) => state.showNotice);

  const openData = useCallback(async () => {
    setData('loading');
    try {
      const db = await getDatabase();
      await loadSettings(db);
      // A lock without a PIN could never be opened, so it is switched off.
      const { settings, set } = useSettingsStore.getState();
      const lockWorks = !settings.lock_enabled || (await hasPin());
      if (!lockWorks) await set('lock_enabled', false);
      useLockStore.getState().init(settings.lock_enabled && lockWorks);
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
  useNotificationWindow(data === 'ready');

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
          <Screen footer={<Button label="Try again" onPress={() => void openData()} />}>
            <Text>Life Line could not open its data.</Text>
          </Screen>
        ) : (
          <BottomSheetModalProvider>
            <View
              style={styles.root}
              importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'}
            >
              <Stack
                screenOptions={{
                  headerShown: false,
                  // Pushed screens slide in; the ones that take over the moment rise up.
                  animation: reduceMotion ? 'fade' : 'ios_from_right',
                  contentStyle: { backgroundColor: colors.background },
                }}
              >
                <Stack.Screen name="index" options={{ animation: 'none' }} />
                <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
                {['rank', 'urge', 'lock', 'focus/[taskId]'].map((name) => (
                  <Stack.Screen key={name} name={name} options={{ animation: reduceMotion ? 'fade' : 'fade_from_bottom' }} />
                ))}
              </Stack>
            </View>
            <LockGate />
          </BottomSheetModalProvider>
        )}
        <PrivacyCover />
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
