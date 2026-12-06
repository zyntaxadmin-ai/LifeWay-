import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { waitSeconds, waitRemainingMs } from '@/domain/lock';
import { removePin, savePin, tryPin } from '@/services/security';
import { SheetContainer, Text } from '@/ui/components';
import { spacing } from '@/ui/theme';

import { PinDots, PinPad } from './PinPad';

export type PinMode = 'set' | 'change' | 'remove';
type Step = 'current' | 'new' | 'confirm';

const STEPS: Record<PinMode, readonly Step[]> = {
  set: ['new', 'confirm'],
  change: ['current', 'new', 'confirm'],
  remove: ['current'],
};

const TITLES: Record<Step, string> = {
  current: 'Enter your PIN',
  new: 'Enter a new PIN',
  confirm: 'Enter it again',
};

type PinSheetProps = {
  visible: boolean;
  mode: PinMode;
  onClose: () => void;
  /** The PIN was saved or removed. */
  onDone: (mode: PinMode) => void;
};

export function PinSheet({ visible, mode, onClose, onDone }: PinSheetProps) {
  const steps = STEPS[mode];
  const [index, setIndex] = useState(0);
  const [pin, setPin] = useState('');
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const step = steps[index] ?? steps[0]!;

  useEffect(() => {
    if (visible) {
      setIndex(0);
      setPin('');
      setDraft('');
      setMessage(null);
    }
  }, [visible, mode]);

  const next = (to: number) => {
    setIndex(to);
    setPin('');
  };

  const complete = async (entered: string) => {
    if (busy) return;
    setBusy(true);
    try {
      if (step === 'current') {
        const check = await tryPin(entered);
        if (check.result === 'ok') {
          setMessage(null);
          if (mode === 'remove') {
            await removePin();
            onDone(mode);
          } else next(index + 1);
        } else {
          setPin('');
          setMessage(
            check.result === 'wait'
              ? `Try again in ${waitSeconds(waitRemainingMs(check.state, Date.now()))} seconds.`
              : 'Wrong PIN.',
          );
        }
      } else if (step === 'new') {
        setDraft(entered);
        setMessage(null);
        next(index + 1);
      } else if (entered === draft) {
        await savePin(entered);
        onDone(mode);
      } else {
        setDraft('');
        setMessage('The PINs did not match.');
        next(steps.indexOf('new'));
      }
    } catch {
      setMessage('The PIN could not be saved.');
      setPin('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SheetContainer visible={visible} onClose={onClose} title={mode === 'remove' ? 'Remove PIN' : TITLES[step]}>
      <View style={styles.body}>
        <Text variant="secondary" accessibilityLiveRegion="polite">
          {message ?? (mode === 'remove' ? TITLES.current : 'Use exactly four digits.')}
        </Text>
        <PinDots length={pin.length} />
        <PinPad value={pin} onChange={setPin} onComplete={(entered) => void complete(entered)} disabled={busy} />
      </View>
    </SheetContainer>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.md, paddingBottom: spacing.md },
});
