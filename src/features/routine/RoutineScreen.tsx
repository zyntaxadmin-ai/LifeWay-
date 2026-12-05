import { useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { addDaysTo, formatFullDate, type DateString } from '@/domain/dates';
import { carriedOver, groupByHour, itemsOn, progressOf, progressText } from '@/domain/recurrence';
import type { Task } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { AddButton, Button, EmptyState, ProgressBar, Screen, Text, TopBar } from '@/ui/components';
import { spacing } from '@/ui/theme';

import { carryToToday, dismissOccurrence, toggleTask } from './actions';
import { CarriedOverCard } from './CarriedOverCard';
import { focusRoute } from './focusRoute';
import { ReviewSheet } from './ReviewSheet';
import { TaskSheet, type TaskSheetTarget } from './TaskSheet';
import { TemplatesSheet } from './TemplatesSheet';
import { Timeline } from './Timeline';
import { useRoutineDay } from './useRoutineDay';
import { WeekStrip } from './WeekStrip';

type OpenSheet = 'task' | 'templates' | 'review' | null;

export function RoutineScreen() {
  const router = useRouter();
  const today = useUiStore((state) => state.today);
  const selected = useUiStore((state) => state.selectedDate) ?? today;
  const selectDate = useUiStore((state) => state.selectDate);
  const weekStart = useSettingsStore((state) => state.settings.week_start);
  const timeFormat = useSettingsStore((state) => state.settings.time_format);
  const day = useRoutineDay(selected, today);

  const [sheet, setSheet] = useState<OpenSheet>(null);
  const [target, setTarget] = useState<TaskSheetTarget>({ key: 0, date: selected, task: null });
  const opened = useRef(0);

  // The date the loaded data belongs to. It trails the selection by one read.
  const date = day?.date ?? selected;
  const items = useMemo(() => (day ? itemsOn(day.tasks, day.occurrences, day.date) : []), [day]);
  const groups = useMemo(() => groupByHour(items), [items]);
  const carried = useMemo(
    () => (day && day.date === today ? carriedOver(day.tasks, day.occurrences, today) : []),
    [day, today],
  );
  const progress = progressOf(items);

  const openTask = useCallback(
    (task: Task | null) => {
      opened.current += 1;
      setTarget({ key: opened.current, date, task });
      setSheet('task');
    },
    [date],
  );
  const toggle = useCallback(
    (task: Task, done: boolean) => void toggleTask(task, date, done),
    [date],
  );
  const close = useCallback(() => setSheet(null), []);

  const startFocus = (task: Task, on: DateString) => {
    setSheet(null);
    router.push(focusRoute(task.id, on));
  };

  const timer = day?.timer ?? null;
  // A long date wraps after the weekday, keeping the day number with its month.
  const title = formatFullDate(today).replace(/(\d) /, '$1 ');

  return (
    <>
      <Screen
        header={<TopBar title={title} showActions />}
        floating={<AddButton accessibilityLabel="Add a task" onPress={() => openTask(null)} />}
      >
        <View style={styles.progress}>
          <ProgressBar
            progress={progress.total === 0 ? 0 : progress.done / progress.total}
            accessibilityLabel={progressText(progress)}
          />
          <Text variant="caption">{progressText(progress)}</Text>
        </View>
        <View>
          <WeekStrip selected={selected} today={today} weekStart={weekStart} onSelect={selectDate} />
          <Button
            variant="text"
            label="Templates"
            onPress={() => setSheet('templates')}
            style={styles.templates}
          />
        </View>
        {timer ? (
          <View style={styles.timer}>
            <Text style={styles.timerText}>A focus session is open.</Text>
            <Button
              variant="text"
              label="Open"
              accessibilityLabel="Open focus session"
              onPress={() => router.push(focusRoute(timer.taskId, timer.occurrenceDate))}
            />
          </View>
        ) : null}
        {carried.length > 0 ? (
          <CarriedOverCard
            tasks={carried}
            onMove={(task) => void carryToToday(task)}
            onDismiss={(task) => void dismissOccurrence(task, addDaysTo(today, -1))}
          />
        ) : null}
        {day && items.length === 0 ? (
          <EmptyState message="No tasks for this day." actionLabel="Add a task" onAction={() => openTask(null)} />
        ) : null}
        {items.length > 0 ? (
          <View>
            <Timeline groups={groups} timeFormat={timeFormat} onToggle={toggle} onOpen={openTask} />
            {date <= today ? (
              <Button variant="text" label="Review day" onPress={() => setSheet('review')} />
            ) : null}
          </View>
        ) : null}
      </Screen>
      <TaskSheet visible={sheet === 'task'} target={target} onClose={close} onFocus={startFocus} />
      <TemplatesSheet visible={sheet === 'templates'} date={date} dayItems={items} onClose={close} />
      <ReviewSheet visible={sheet === 'review'} date={date} progress={progress} onClose={close} />
    </>
  );
}

const styles = StyleSheet.create({
  progress: { gap: spacing.xs },
  templates: { alignSelf: 'flex-end' },
  timer: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  timerText: { flex: 1 },
});
