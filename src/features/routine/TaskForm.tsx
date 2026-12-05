import { StyleSheet, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import { formatShortDate, WEEKDAY_SHORT, type DateString } from '@/domain/dates';
import { hasWeekday, toggleWeekday } from '@/domain/recurrence';
import { TITLE_MAX, type TaskDraft } from '@/domain/taskDraft';
import type { RepeatType } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import {
  Chip,
  DayCircle,
  SegmentedControl,
  Text,
  TextField,
  TimeField,
  ToggleTile,
} from '@/ui/components';
import { gap, size, spacing } from '@/ui/theme';

import { QUICK_PICKS } from './quickPicks';

const REPEAT_OPTIONS: readonly { value: RepeatType; label: string }[] = [
  { value: 'once', label: 'Once' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Days' },
];

type TaskFormProps = {
  draft: TaskDraft;
  onChange: (draft: TaskDraft) => void;
  /** The date a one-time task will be on. Without it the repeat and reminder fields are left out. */
  scheduleDate?: DateString;
  /** Offered while a new task is being added. */
  quickPicks?: boolean;
};

/** The fields of a task, inside a sheet. Template items use the same form without a schedule. */
export function TaskForm({ draft, onChange, scheduleDate, quickPicks }: TaskFormProps) {
  const timeFormat = useSettingsStore((state) => state.settings.time_format);
  const set = (change: Partial<TaskDraft>) => onChange({ ...draft, ...change });

  const repeatNote = !scheduleDate
    ? null
    : draft.repeatType === 'daily'
      ? 'Repeats every day at this time.'
      : draft.repeatType === 'once'
        ? formatShortDate(scheduleDate)
        : null;

  return (
    <View style={styles.form}>
      <TextField
        inSheet
        labelInside
        label="Title"
        value={draft.title}
        maxLength={TITLE_MAX}
        onChangeText={(title) => set({ title })}
      />
      {quickPicks ? (
        <View>
          <Text variant="caption">Quick picks</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.picks}
          >
            {QUICK_PICKS.map((pick) => (
              <Chip
                key={pick.title}
                label={pick.title}
                selected={draft.title === pick.title}
                onPress={() => set({ title: pick.title, time: pick.time })}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}
      <View style={styles.schedule}>
        <View style={styles.time}>
          <TimeField
            label="Time"
            value={draft.time}
            timeFormat={timeFormat}
            onChange={(time) => set({ time })}
          />
        </View>
        {scheduleDate ? (
          <View style={styles.repeat}>
            <Text variant="caption">Repeat</Text>
            <SegmentedControl
              accessibilityLabel="Repeat"
              options={REPEAT_OPTIONS}
              value={draft.repeatType}
              onChange={(repeatType) => set({ repeatType })}
            />
          </View>
        ) : null}
      </View>
      {repeatNote ? <Text variant="caption">{repeatNote}</Text> : null}
      {scheduleDate && draft.repeatType === 'weekdays' ? (
        <View style={styles.days}>
          {WEEKDAY_SHORT.map((name, weekday) => (
            <DayCircle
              key={name}
              label={name.slice(0, 1)}
              accessibilityLabel={name}
              selected={hasWeekday(draft.weekdaysMask, weekday)}
              onPress={() => set({ weekdaysMask: toggleWeekday(draft.weekdaysMask, weekday) })}
            />
          ))}
        </View>
      ) : null}
      <View style={styles.tiles}>
        {scheduleDate ? (
          <ToggleTile
            icon="bell"
            label="Reminder"
            value={draft.reminder}
            onChange={(reminder) => set({ reminder })}
          />
        ) : null}
        <ToggleTile
          icon="star"
          label="Important"
          value={draft.priority === 'important'}
          onChange={(important) => set({ priority: important ? 'important' : 'normal' })}
        />
      </View>
      <TextField
        inSheet
        labelInside
        multiline
        label="Note (optional)"
        value={draft.note}
        onChangeText={(note) => set({ note })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: gap.card },
  picks: { gap: spacing.sm },
  schedule: { flexDirection: 'row', gap: gap.card },
  // The repeat control takes the rest of the row.
  time: { minWidth: size.timeField },
  repeat: { flex: 1, gap: spacing.xs },
  days: { flexDirection: 'row' },
  tiles: { flexDirection: 'row', gap: gap.card },
});
