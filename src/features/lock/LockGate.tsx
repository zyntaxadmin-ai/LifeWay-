import { useBottomSheetModal } from '@gorhom/bottom-sheet';
import { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { useLockStore } from '@/store/lockStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/ui/useTheme';

import { LockScreen } from './LockScreen';

/**
 * Covers the whole app with the lock screen while it is locked, and locks it
 * again when it returns after more than 30 seconds in the background. Mount
 * inside the bottom sheet provider, so an open sheet can be closed.
 */
export function LockGate() {
  const { colors } = useTheme();
  const { dismissAll } = useBottomSheetModal();
  const locked = useLockStore((state) => state.appLocked);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      const lock = useLockStore.getState();
      if (next === 'background') lock.appBackgrounded(Date.now());
      else if (next === 'active') {
        lock.appActive(Date.now(), useSettingsStore.getState().settings.lock_enabled);
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (locked) dismissAll();
  }, [locked, dismissAll]);

  if (!locked) return null;
  return (
    <View accessibilityViewIsModal style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}>
      <LockScreen onUnlocked={() => useLockStore.getState().unlockApp()} />
    </View>
  );
}
