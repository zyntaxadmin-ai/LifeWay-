import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatTime, nextFullHour, WEEKDAY_SHORT, type DateString } from '@/domain/dates';
import { hasWeekday } from '@/domain/recurrence';
import { draftFromTask, isDraftValid, newTaskDraft, type RepeatChoice } from '@/domain/taskDraft';
import type { Task } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import { Button, Dialog, SheetContainer, Text } from '@/ui/components';
import { gap } from '@/ui/theme';

import { addTask, deleteFromDate, deleteOnceTask, dismissOccurrence, editTask } from './actions';
import { TaskForm } from './TaskForm';

/** What the sheet was opened for. A new `key` starts it fresh. */
export type TaskSheetTarget = {
  key: number;
  date: DateString;
  task: Task | null;
  lastRepeat: RepeatChoice | null;
};

type TaskSheetProps = {
  visible: boolean;
  target: TaskSheetTarget;
  onClose: () => void;
  onFocus: (task: Task, date: DateString) => void;
};

export function TaskSheet({ visible, ...props }: TaskSheetProps) {
  return <TaskSheetBody key={props.target.key} visible={visible} {...props} />;
}

function repeatText(task: Task): string {
  if (task.repeatType === 'once') return 'once';
  if (task.repeatType === 'daily') return 'every day';
  return WEEKDAY_SHORT.filter((_, weekday) => hasWeekday(task.weekdaysMask, weekday)).join(', ');
}

function TaskSheetBody({ visible, target, onClose, onFocus }: TaskSheetProps) {
  const { task, date } = target;
  const timeFormat = useSettingsStore((state) => state.settings.time_format);
  const [editing, setEditing] = useState(task === null);
  const [draft, setDraft] = useState(() =>
    task ? draftFromTask(task, date) : newTaskDraft(nextFullHour(), date, target.lastRepeat),
  );
  const [added, setAdded] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const busy = useRef(false);

  // One write per sheet at a time, so a double tap cannot add a task twice.
  const write = async (change: () => Promise<boolean>, after: () => void) => {
    if (busy.current) return;
    busy.current = true;
    const saved = await change();
    busy.current = false;
    if (saved) after();
  };

  const save = () => void write(() => (task ? editTask(task, draft, date) : addTask(draft, date)), onClose);

  const saveAndContinue = () =>
    void write(
      () => addTask(draft, date),
      () => {
        setAdded(draft.title.trim());
        setDraft(newTaskDraft(nextFullHour(), date, draft));
      },
    );

  const remove = (change: () => Promise<boolean>) => {
    setConfirming(false);
    void write(change, onClose);
  };

  const title = !task ? 'Add task' : editing ? 'Edit task' : task.title;
  const back = task && editing ? () => setEditing(false) : undefined;
  const action = editing ? { label: 'Save', onPress: save, disabled: !isDraftValid(draft) } : undefined;

  return (
    <>
      <SheetContainer
        visible={visible}
        onClose={onClose}
        onBack={back}
        title={title}
        action={action}
      >
        {task && !editing ? (
          <>
            <Text variant="caption">
              {`${formatTime(task.time, timeFormat)}, ${repeatText(task)}`}
            </Text>
            {task.note ? <Text>{task.note}</Text> : null}
            <View style={styles.actions}>
              <Button label="Start focus timer" onPress={() => onFocus(task, date)} />
              <Button variant="outline" label="Edit" onPress={() => setEditing(true)} />
            </View>
          </>
        ) : (
          <>
            <TaskForm draft={draft} onChange={setDraft} scheduleDate={date} quickPicks={!task} />
            {task ? (
              <Button variant="quiet" label="Delete" onPress={() => setConfirming(true)} />
            ) : (
              <View style={styles.actions}>
                <Button
                  variant="text"
                  label="Save and add another"
                  disabled={!isDraftValid(draft)}
                  onPress={saveAndContinue}
                />
                {added && !draft.title ? (
                  <Text variant="caption" accessibilityLiveRegion="polite">
                    {`Saved "${added}".`}
                  </Text>
                ) : null}
              </View>
            )}
          </>
        )}
      </SheetContainer>
      {task ? (
        <Dialog
          visible={confirming}
          onClose={() => setConfirming(false)}
          title={task.repeatType === 'once' ? 'Delete this task?' : 'Delete repeating task'}
          message={
            task.repeatType === 'once' ? task.title : 'Completed days in the past are kept.'
          }
          actions={[
            ...(task.repeatType === 'once'
              ? [{ label: 'Delete', quiet: true, onPress: () => remove(() => deleteOnceTask(task, date)) }]
              : [
                  {
                    label: 'Only this day',
                    quiet: true,
                    onPress: () => remove(() => dismissOccurrence(task, date)),
                  },
                  {
                    label: 'This and all upcoming',
                    quiet: true,
                    onPress: () => remove(() => deleteFromDate(task, date)),
                  },
                ]),
            { label: 'Cancel', onPress: () => setConfirming(false) },
          ]}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.card },
});
