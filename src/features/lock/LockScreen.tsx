import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  FRESH_LOCK_STATE,
  showsForgot,
  waitRemainingMs,
  waitSeconds,
  type LockState,
} from '@/domain/lock';
import {
  authenticateWithBiometrics,
  biometricAvailable,
  readLockState,
  tryPin,
} from '@/services/security';
import { useSettingsStore } from '@/store/settingsStore';
import { Button, Icon, Screen, Text } from '@/ui/components';
import { radius, screenPadding, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { ResetFlow } from '../settings/ResetFlow';
import { PinDots, PinPad } from './PinPad';

type LockScreenProps = {
  title?: string;
  onUnlocked: () => void;
  /** Shown when the screen can be left without unlocking, such as for the Streak tab. */
  onCancel?: () => void;
};

export function LockScreen({ title = 'Enter your PIN', onUnlocked, onCancel }: LockScreenProps) {
  const { colors } = useTheme();
  const biometricOn = useSettingsStore((state) => state.settings.biometric_enabled);
  const [pin, setPin] = useState('');
  const [lock, setLock] = useState<LockState>(FRESH_LOCK_STATE);
  const [now, setNow] = useState(() => Date.now());
  const [wrong, setWrong] = useState(false);
  const [refused, setRefused] = useState(0);
  const [canUseBiometric, setCanUseBiometric] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [resetting, setResetting] = useState(false);
  const checking = useRef(false);
  const unlocked = useRef(onUnlocked);
  unlocked.current = onUnlocked;

  const remaining = waitRemainingMs(lock, now);
  const waiting = remaining > 0;

  const fingerprint = async () => {
    if (await authenticateWithBiometrics('Unlock Life Line')) unlocked.current();
  };

  // The prompt opens by itself when fingerprint is on.
  useEffect(() => {
    let current = true;
    const start = async () => {
      setLock(await readLockState());
      setNow(Date.now());
      const available = biometricOn && (await biometricAvailable());
      if (!current) return;
      setCanUseBiometric(available);
      if (available) await fingerprint();
    };
    void start();
    return () => {
      current = false;
    };
  }, [biometricOn]);

  useEffect(() => {
    if (!waiting) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [waiting]);

  const submit = async (entered: string) => {
    if (checking.current) return;
    checking.current = true;
    try {
      const check = await tryPin(entered);
      setLock(check.state);
      setNow(Date.now());
      setPin('');
      if (check.result === 'ok') unlocked.current();
      else {
        setWrong(check.result === 'wrong');
        setRefused((count) => count + 1);
      }
    } finally {
      checking.current = false;
    }
  };

  const message = waiting
    ? `Try again in ${waitSeconds(remaining)} seconds.`
    : wrong
      ? 'Wrong PIN.'
      : null;

  return (
    <Screen
      scroll={false}
      header={
        <View style={styles.header}>
          <View style={[styles.badge, { backgroundColor: colors.primaryTint }]}>
            <Icon name="lock" color="primaryText" />
          </View>
          <Text variant="screenTitle" accessibilityRole="header" style={styles.centred}>
            {title}
          </Text>
          <Text variant="secondary" accessibilityLiveRegion="polite" style={[styles.message, styles.centred]}>
            {message ?? ' '}
          </Text>
        </View>
      }
    >
      <View style={styles.body}>
        <PinDots length={pin.length} wrong={refused} />
        <View style={styles.options}>
          {canUseBiometric ? (
            <Button variant="text" label="Use fingerprint" onPress={() => void fingerprint()} />
          ) : null}
          {showsForgot(lock) ? (
            <Button variant="text" label="Forgot PIN" onPress={() => setForgot((open) => !open)} />
          ) : null}
          {onCancel ? <Button variant="text" label="Cancel" onPress={onCancel} /> : null}
        </View>
        {forgot ? (
          canUseBiometric ? (
            <Button label="Unlock with fingerprint" onPress={() => void fingerprint()} />
          ) : (
            <View style={styles.forgot}>
              <Text variant="secondary">Without the PIN, the only option is to reset the app.</Text>
              <Button variant="outline" label="Reset app" onPress={() => setResetting(true)} />
            </View>
          )
        ) : null}
        <View style={styles.fill} />
        <PinPad value={pin} onChange={setPin} onComplete={(entered) => void submit(entered)} disabled={waiting} />
      </View>
      <ResetFlow
        visible={resetting}
        intro="Without the PIN, the only option is to reset the app."
        onClose={() => setResetting(false)}
        onDone={() => {
          setResetting(false);
          unlocked.current();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', paddingHorizontal: screenPadding, paddingTop: spacing.xl, gap: spacing.sm },
  badge: {
    width: size.field,
    height: size.field,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centred: { textAlign: 'center' },
  message: { minHeight: 20 },
  body: { flex: 1, paddingHorizontal: screenPadding, paddingBottom: spacing.lg, gap: spacing.md },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: spacing.md },
  forgot: { gap: spacing.xs },
  fill: { flex: 1 },
});
