import { useCallback, useEffect, useState } from 'react';

import { PinSheet, type PinMode } from '@/features/lock/PinSheet';
import { authenticateWithBiometrics, biometricAvailable, hasPin } from '@/services/security';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Screen, Text, TopBar } from '@/ui/components';

import { NavRow, SettingsSection, SwitchRow } from './rows';
import { useSetting } from './useSetting';

type Sheet = { mode: PinMode; thenStreak: boolean } | null;

export function SecurityScreen() {
  const [pin, setPin] = useState(false);
  const [fingerprint, setFingerprint] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [lockEnabled, setLockEnabled] = useSetting('lock_enabled');
  const [biometric, setBiometric] = useSetting('biometric_enabled');
  const [streakLock, setStreakLock] = useSetting('streak_lock_enabled');
  const [hide, setHide] = useSetting('hide_in_recents');

  useEffect(() => {
    void hasPin().then(setPin);
    void biometricAvailable().then(setFingerprint);
  }, []);

  const close = useCallback(() => setSheet(null), []);

  const done = async (mode: PinMode) => {
    const settings = useSettingsStore.getState();
    const streak = sheet?.thenStreak ?? false;
    setSheet(null);
    try {
      if (mode === 'remove') {
        await settings.set('lock_enabled', false);
        await settings.set('biometric_enabled', false);
        await settings.set('streak_lock_enabled', false);
        setPin(false);
      } else if (mode === 'set') {
        // A PIN set only for the Streak tab does not lock the rest of the app.
        await settings.set('lock_enabled', !streak);
        if (streak) await settings.set('streak_lock_enabled', true);
        setPin(true);
      }
    } catch {
      useUiStore.getState().showNotice('That change was not saved.');
    }
  };

  const toggleFingerprint = async (value: boolean) => {
    if (!value) return setBiometric(false);
    if (await authenticateWithBiometrics('Turn on fingerprint')) setBiometric(true);
  };

  return (
    <>
      <Screen header={<TopBar title="Security" showBack />}>
        <SettingsSection title="PIN">
          {pin ? (
            <NavRow title="Change PIN" onPress={() => setSheet({ mode: 'change', thenStreak: false })} />
          ) : (
            <NavRow title="Set PIN" subtitle="Four digits" onPress={() => setSheet({ mode: 'set', thenStreak: false })} />
          )}
          {pin ? <NavRow title="Remove PIN" onPress={() => setSheet({ mode: 'remove', thenStreak: false })} /> : null}
          {pin ? <SwitchRow title="Lock the app" value={lockEnabled} onChange={setLockEnabled} /> : null}
          {pin && fingerprint ? (
            <SwitchRow title="Fingerprint" value={biometric} onChange={(value) => void toggleFingerprint(value)} />
          ) : null}
        </SettingsSection>
        <SettingsSection title="Streak">
          <SwitchRow
            title="Lock the Streak tab separately"
            subtitle="Asks again after the app was in the background."
            value={streakLock}
            onChange={(value) => {
              if (value && !pin) setSheet({ mode: 'set', thenStreak: true });
              else setStreakLock(value);
            }}
          />
        </SettingsSection>
        <SettingsSection title="Privacy">
          <SwitchRow
            title="Hide app content in recent apps"
            subtitle="Also blocks screenshots."
            value={hide}
            onChange={setHide}
          />
        </SettingsSection>
        <Text variant="caption">Without the PIN, the only option is to reset the app.</Text>
      </Screen>
      <PinSheet visible={sheet !== null} mode={sheet?.mode ?? 'set'} onClose={close} onDone={(mode) => void done(mode)} />
    </>
  );
}
