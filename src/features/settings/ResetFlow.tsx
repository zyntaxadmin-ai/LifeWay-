import { useEffect, useState } from 'react';

import { Dialog, TextField } from '@/ui/components';

import { resetEverything } from './dataActions';

type ResetFlowProps = {
  visible: boolean;
  onClose: () => void;
  /** Runs after the data has been deleted. */
  onDone: () => void;
  /** A plain line before the list, such as why this is the only way in. */
  intro?: string;
};

const CONFIRM_WORD = 'DELETE';

/** Two steps: what will be deleted, then a typed word. Nothing is red. */
export function ResetFlow({ visible, onClose, onDone, intro }: ResetFlowProps) {
  const [step, setStep] = useState<'list' | 'type'>('list');
  const [typed, setTyped] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (visible) {
      setStep('list');
      setTyped('');
      setFailed(false);
    }
  }, [visible]);

  const confirm = async () => {
    if (await resetEverything()) onDone();
    else setFailed(true);
  };

  const list =
    'This deletes all tasks, templates, day reviews, focus sessions, workout entries, Streak entries, Aura, settings and your PIN. It cannot be undone.';

  return step === 'list' ? (
    <Dialog
      visible={visible}
      title="Reset all data?"
      message={intro ? `${intro} ${list}` : list}
      onClose={onClose}
      actions={[
        { label: 'Cancel', onPress: onClose },
        { label: 'Continue', quiet: true, onPress: () => setStep('type') },
      ]}
    />
  ) : (
    <Dialog
      visible={visible}
      title={`Type ${CONFIRM_WORD} to confirm`}
      message={failed ? 'The data could not be deleted. Try again.' : undefined}
      onClose={onClose}
      actions={[
        { label: 'Cancel', onPress: onClose },
        {
          label: 'Delete everything',
          quiet: true,
          disabled: typed !== CONFIRM_WORD,
          onPress: () => void confirm(),
        },
      ]}
    >
      <TextField label={`Type ${CONFIRM_WORD}`} labelInside value={typed} onChangeText={setTyped} />
    </Dialog>
  );
}
