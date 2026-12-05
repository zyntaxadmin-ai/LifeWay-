import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatShortDate, type DateString } from '@/domain/dates';
import type { WorkoutLog, WorkoutType } from '@/domain/types';
import {
  DURATION_MAX,
  DURATION_PRESETS,
  stepDuration,
  WORKOUT_NOTE_MAX,
  WORKOUT_TYPES,
} from '@/domain/workoutStreak';
import { Button, Chip, SheetContainer, Stepper, Text, TextField } from '@/ui/components';
import { gap } from '@/ui/theme';

import { clearWorkout, saveWorkoutDetails, setWorkoutStatus } from './actions';

export type WorkoutSheetTarget = {
  /** Changes with every opening, so the form starts again. */
  key: number;
  date: DateString;
  view: 'day' | 'details';
};

type WorkoutSheetProps = {
  visible: boolean;
  target: WorkoutSheetTarget;
  log: WorkoutLog | undefined;
  onClose: () => void;
};

/** Sets a day to done, rest or clear, and edits the details of a done day. */
export function WorkoutSheet({ visible, target, log, onClose }: WorkoutSheetProps) {
  const [view, setView] = useState(target.view);
  const [type, setType] = useState<WorkoutType | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [note, setNote] = useState('');

  const fill = () => {
    setType(log?.type ?? null);
    setDuration(log?.durationMin ?? null);
    setNote(log?.note ?? '');
  };

  // Only a new opening resets the form; a reload of the data must not.
  useEffect(() => {
    setView(target.view);
    fill();
  }, [target.key]);

  const { date } = target;

  const save = async () => {
    if (await saveWorkoutDetails(date, { type, durationMin: duration, note })) onClose();
  };
  const choose = async (status: WorkoutLog['status']) => {
    if (!(await setWorkoutStatus(date, status))) return;
    if (status === 'rest') return onClose();
    if (log?.status !== 'done') {
      setType(null);
      setDuration(null);
      setNote('');
    }
    setView('details');
  };
  const clear = async () => {
    if (await clearWorkout(date)) onClose();
  };

  const details = view === 'details';

  return (
    <SheetContainer
      visible={visible}
      onClose={onClose}
      title={formatShortDate(date)}
      action={details ? { label: 'Save', onPress: () => void save() } : undefined}
      onBack={
        details && target.view === 'day'
          ? () => {
              fill();
              setView('day');
            }
          : undefined
      }
    >
      {details ? (
        <>
          <Text variant="secondary">Details are optional.</Text>
          <View style={styles.chips}>
            {WORKOUT_TYPES.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={type === option.value}
                onPress={() => setType(type === option.value ? null : option.value)}
              />
            ))}
          </View>
          <Text variant="caption">Duration</Text>
          <View style={styles.chips}>
            {DURATION_PRESETS.map((minutes) => (
              <Chip
                key={minutes}
                label={`${minutes} min`}
                selected={duration === minutes}
                onPress={() => setDuration(duration === minutes ? null : minutes)}
              />
            ))}
          </View>
          <Stepper
            label="minutes"
            value={String(duration ?? 0)}
            onDecrease={() => setDuration((value) => stepDuration(value, -1))}
            onIncrease={() => setDuration((value) => stepDuration(value, 1))}
            canDecrease={duration !== null}
            canIncrease={(duration ?? 0) < DURATION_MAX}
          />
          <TextField
            inSheet
            labelInside
            label="Note"
            value={note}
            onChangeText={setNote}
            maxLength={WORKOUT_NOTE_MAX}
          />
        </>
      ) : (
        <View style={styles.chips}>
          <Chip label="Done" selected={log?.status === 'done'} onPress={() => void choose('done')} />
          <Chip label="Rest" selected={log?.status === 'rest'} onPress={() => void choose('rest')} />
          {log ? <Button variant="text" label="Clear" onPress={() => void clear()} /> : null}
        </View>
      )}
    </SheetContainer>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.card },
});
