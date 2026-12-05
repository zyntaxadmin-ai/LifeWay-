import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MOODS, NO_DETAILS, PLACES, TIMES_OF_DAY, TRIGGERS, type SlipDetails } from '@/domain/cleanStreak';
import { formatShortDate, type DateString } from '@/domain/dates';
import type { QuitLog } from '@/domain/types';
import { Button, Chip, SheetContainer, Text } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';

import { ChoiceField } from './ChoiceField';

export type StreakSheetTarget = {
  /** Changes with every opening, so the form starts again. */
  key: number;
  date: DateString;
  view: 'day' | 'slip';
};

type StreakSheetProps = {
  visible: boolean;
  target: StreakSheetTarget;
  log: QuitLog | undefined;
  onClean: (date: DateString) => void;
  onSaveSlip: (date: DateString, details: SlipDetails) => void;
  onClear: (date: DateString) => void;
  onClose: () => void;
};

const detailsOf = (log: QuitLog | undefined): SlipDetails =>
  log?.status === 'slip'
    ? { timeOfDay: log.timeOfDay, mood: log.mood, trigger: log.trigger, place: log.place }
    : NO_DETAILS;

/** Marks a past day, and records a slip with its optional details. */
export function StreakSheet({
  visible,
  target,
  log,
  onClean,
  onSaveSlip,
  onClear,
  onClose,
}: StreakSheetProps) {
  const [view, setView] = useState(target.view);
  const [details, setDetails] = useState(() => detailsOf(log));

  // Only a new opening resets the form; a reload of the data must not.
  useEffect(() => {
    setView(target.view);
    setDetails(detailsOf(log));
  }, [target.key]);

  const { date } = target;
  const slip = view === 'slip';
  const change = (part: Partial<SlipDetails>) => setDetails((value) => ({ ...value, ...part }));

  return (
    <SheetContainer
      visible={visible}
      onClose={onClose}
      title={formatShortDate(date)}
      action={slip ? { label: 'Save', onPress: () => onSaveSlip(date, details) } : undefined}
      onBack={slip && target.view === 'day' ? () => setView('day') : undefined}
    >
      {slip ? (
        // Keyed by opening, so the "Other" fields start from this day's values.
        <View key={target.key} style={styles.form}>
          <Text variant="secondary">Log a slip. Details are optional.</Text>
          <View>
            <Text variant="caption">Time of day</Text>
            <View style={styles.chips}>
              {TIMES_OF_DAY.map((option) => (
                <Chip
                  key={option.value}
                  label={option.label}
                  selected={details.timeOfDay === option.value}
                  onPress={() =>
                    change({ timeOfDay: details.timeOfDay === option.value ? null : option.value })
                  }
                />
              ))}
            </View>
          </View>
          <ChoiceField label="Mood" options={MOODS} value={details.mood} onChange={(mood) => change({ mood })} />
          <ChoiceField
            label="Trigger"
            options={TRIGGERS}
            value={details.trigger}
            onChange={(trigger) => change({ trigger })}
          />
          <ChoiceField label="Place" options={PLACES} value={details.place} onChange={(place) => change({ place })} />
        </View>
      ) : (
        <View style={styles.chips}>
          <Chip label="Clean" selected={log?.status === 'clean'} onPress={() => onClean(date)} />
          <Chip label="Slip" selected={log?.status === 'slip'} onPress={() => setView('slip')} />
          {log ? <Button variant="text" label="Clear" onPress={() => onClear(date)} /> : null}
        </View>
      )}
    </SheetContainer>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.tight },
});
