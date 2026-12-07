import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PinSheet, type PinMode } from '@/features/lock/PinSheet';
import { SwitchRow } from '@/features/settings/rows';
import { useSetting } from '@/features/settings/useSetting';
import {
  notificationAccess,
  requestNotificationAccess,
  type NotificationAccess,
} from '@/services/notifications';
import { authenticateWithBiometrics, biometricAvailable, hasPin } from '@/services/security';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { enabledTrackers } from '@/features/registry';
import { Button, Card, Divider, Text } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';

import { finishOnboarding } from './finish';
import { OnboardingFrame } from './OnboardingFrame';

type Sheet = { mode: PinMode; thenStreak: boolean } | null;
type Reminders = 'asking' | 'allowed' | 'blocked' | 'later';

export function StepLock() {
  const router = useRouter();
  const features = useOnboardingStore((state) => state.features);
  const [pin, setPin] = useState(false);
  const [fingerprint, setFingerprint] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [reminders, setReminders] = useState<Reminders>('asking');
  const [busy, setBusy] = useState(false);
  const [lockEnabled, setLockEnabled] = useSetting('lock_enabled');
  const [biometric, setBiometric] = useSetting('biometric_enabled');
  const [streakLock, setStreakLock] = useSetting('streak_lock_enabled');
  const hasStreak = features.includes('streak');

  useEffect(() => {
    void hasPin().then(setPin);
    void biometricAvailable().then(setFingerprint);
    void notificationAccess().then((access: NotificationAccess) => {
      if (access === 'granted') setReminders('allowed');
    });
  }, []);

  const close = useCallback(() => setSheet(null), []);

  const done = async (mode: PinMode) => {
    const settings = useSettingsStore.getState();
    const onlyStreak = sheet?.thenStreak ?? false;
    setSheet(null);
    try {
      if (mode === 'remove') {
        await settings.set('lock_enabled', false);
        await settings.set('biometric_enabled', false);
        await settings.set('streak_lock_enabled', false);
        setPin(false);
      } else if (mode === 'set') {
        // A PIN set only for the Streak tab does not lock the rest of the app.
        await settings.set('lock_enabled', !onlyStreak);
        if (onlyStreak) await settings.set('streak_lock_enabled', true);
        setPin(true);
      }
    } catch {
      useUiStore.getState().showNotice('That change was not saved.');
    }
  };

  const togglePin = (value: boolean) => {
    if (!value) setSheet({ mode: 'remove', thenStreak: false });
    else if (pin) setLockEnabled(true);
    else setSheet({ mode: 'set', thenStreak: false });
  };

  const toggleFingerprint = async (value: boolean) => {
    if (!value) return setBiometric(false);
    if (await authenticateWithBiometrics('Turn on fingerprint')) setBiometric(true);
  };

  const toggleStreakLock = (value: boolean) => {
    if (value && !pin) setSheet({ mode: 'set', thenStreak: true });
    else setStreakLock(value);
  };

  const allow = async () => {
    const access = await requestNotificationAccess();
    setReminders(access === 'granted' ? 'allowed' : 'blocked');
  };

  const finish = async () => {
    if (busy) return;
    setBusy(true);
    const enabled = await finishOnboarding();
    setBusy(false);
    const first = enabled ? enabledTrackers(enabled)[0] : undefined;
    if (first) router.replace(first.route);
  };

  const noLock = !lockEnabled && !streakLock;

  return (
    <>
      <OnboardingFrame
        step={3}
        footer={
          <>
            <Button variant="primary" label="Finish" disabled={busy} onPress={() => void finish()} />
            {noLock ? <Button variant="text" label="Skip for now" disabled={busy} onPress={() => void finish()} /> : null}
          </>
        }
      >
        <Text variant="screenTitle" accessibilityRole="header">
          Set a lock.
        </Text>
        <Text variant="secondary">The PIN stays on this device. Without it, the only way back in is to reset the app.</Text>
        <Card style={styles.card}>
          <SwitchRow title="PIN" subtitle="Four digits, asked when you open the app." value={lockEnabled} onChange={togglePin} />
          {fingerprint && pin ? (
            <>
              <Divider />
              <SwitchRow title="Fingerprint" value={biometric} onChange={(value) => void toggleFingerprint(value)} />
            </>
          ) : null}
          {hasStreak ? (
            <>
              <Divider />
              <SwitchRow
                title="Lock the Streak tab separately"
                subtitle="Asks again after the app was in the background."
                value={streakLock}
                onChange={toggleStreakLock}
              />
            </>
          ) : null}
        </Card>

        <Text variant="sectionHeading" accessibilityRole="header" style={styles.heading}>
          Reminders
        </Text>
        <Card style={styles.reminders}>
          <Text>Life Line can remind you about tasks, workouts and check-ins. Reminders are made on this device and never leave it.</Text>
          <View style={styles.choices}>
            <Button
              variant={reminders === 'allowed' ? 'outlinePrimary' : 'outline'}
              label="Allow notifications"
              onPress={() => void allow()}
            />
            <Button
              variant={reminders === 'later' ? 'outlinePrimary' : 'outline'}
              label="Not now"
              onPress={() => setReminders('later')}
            />
          </View>
          {reminders === 'allowed' ? <Text variant="secondary">Reminders are allowed.</Text> : null}
          {reminders === 'blocked' ? (
            <Text variant="secondary">Notifications are off for Life Line. You can allow them in the system settings.</Text>
          ) : null}
          {reminders === 'later' ? (
            <Text variant="secondary">No reminders for now. Turn them on in Settings, Notifications.</Text>
          ) : null}
        </Card>
      </OnboardingFrame>
      <PinSheet visible={sheet !== null} mode={sheet?.mode ?? 'set'} onClose={close} onDone={(mode) => void done(mode)} />
    </>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: spacing.xs },
  heading: { marginTop: spacing.sm },
  reminders: { gap: spacing.sm },
  choices: { flexDirection: 'row', flexWrap: 'wrap', columnGap: gap.card },
});
