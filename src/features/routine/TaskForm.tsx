import { StyleSheet, View } from 'react-native';

import { formatShortDate, WEEKDAY_SHORT, type DateString } from '@/domain/dates';
import { hasWeekday, toggleWeekday } from '@/domain/recurrence';
import { TITLE_MAX, type TaskDraft } from '@/domain/taskDraft';
import type { Priority, RepeatType } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import { Chip, ListRow, SegmentedControl, Text, TextField, TimeField, Toggle } from '@/ui/components';
import { spacing } from '@/ui/theme';

const REPEAT_OPTIONS: readonly { value: RepeatType; label: string }[] = [
  { value: 'once', label: 'Once' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Selected days' },
];

const PRIORITY_OPTIONS: readonly { value: Priority; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'important', label: 'Important' },
];

type TaskFormProps = {
  draft: TaskDraft;
  onChange: (draft: TaskDraft) => void;
  /** The date a one-time task will be on. Without it the repeat and reminder fields are left out. */
  scheduleDate?: DateString;
};

/** The fields of a task, inside a sheet. Template items use the same form without a schedule. */
export function TaskForm({ draft, onChange, scheduleDate }: TaskFormProps) {
  const timeFormat = useSettingsStore((state) => state.settings.time_format);
  const set = (change: Partial<TaskDraft>) => onChange({ ...draft, ...change });

  return (
    <View style={styles.form}>
      <TextField
        inSheet
        label="Title"
        value={draft.title}
        maxLength={TITLE_MAX}
        onChangeText={(title) => set({ title })}
      />
      <TimeField
        inSheet
        label="Time"
        value={draft.time}
        timeFormat={timeFormat}
        onChange={(time) => set({ time })}
      />
      {scheduleDate ? (
        <>
          <View style={styles.field}>
            <Text variant="secondary">Repeat</Text>
            <SegmentedControl
              accessibilityLabel="Repeat"
              options={REPEAT_OPTIONS}
              value={draft.repeatType}
              onChange={(repeatType) => set({ repeatType })}
            />
            {draft.repeatType === 'once' ? (
              <Text variant="caption">{formatShortDate(scheduleDate)}</Text>
            ) : null}
            {draft.repeatType === 'weekdays' ? (
              <View style={styles.days}>
                {WEEKDAY_SHORT.map((name, weekday) => (
                  <Chip
                    key={name}
                    label={name}
                    selected={hasWeekday(draft.weekdaysMask, weekday)}
                    onPress={() => set({ weekdaysMask: toggleWeekday(draft.weekdaysMask, weekday) })}
                  />
                ))}
              </View>
            ) : null}
          </View>
          <ListRow
            title="Reminder"
            right={
              <Toggle
                accessibilityLabel="Reminder"
                value={draft.reminder}
                onChange={(reminder) => set({ reminder })}
              />
            }
          />
        </>
      ) : null}
      <View style={styles.field}>
        <Text variant="secondary">Priority</Text>
        <SegmentedControl
          accessibilityLabel="Priority"
          options={PRIORITY_OPTIONS}
          value={draft.priority}
          onChange={(priority) => set({ priority })}
        />
      </View>
      <TextField
        inSheet
        multiline
        label="Note (optional)"
        value={draft.note}
        onChangeText={(note) => set({ note })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  field: { gap: spacing.xs },
  days: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm },
});
