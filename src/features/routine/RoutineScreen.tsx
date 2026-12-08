import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addDaysTo, formatFullDate, formatShortDate, type DateString } from '@/domain/dates';
import { carriedOver, itemsOn, orderForDay, progressOf, type DayItem } from '@/domain/recurrence';
import type { Task } from '@/domain/types';
import { RankCard } from '@/features/rank/RankCard';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Button, Canopy, Card, EmptyState, Icon, Rise, Screen, Text } from '@/ui/components';
import { gap, screenPadding, size, spacing, tabBarClearance } from '@/ui/theme';

import { carryToToday, dismissOccurrence, toggleTask } from './actions';
import { CarriedOverCard } from './CarriedOverCard';
import { DayHeading } from './DayHeading';
import { focusRoute } from './focusRoute';
import { ReviewSheet } from './ReviewSheet';
import { SlidingCell } from './SlidingCell';
import { TaskItem } from './TaskItem';
import { TaskSheet, type TaskSheetTarget } from './TaskSheet';
import { TemplatesSheet } from './TemplatesSheet';
import { useRoutineDay } from './useRoutineDay';
import { WeekStrip } from './WeekStrip';

type OpenSheet = 'task' | 'templates' | 'review' | null;

/** Cards above the task list take the first places in the entrance order. */
const CARDS_ABOVE = 3;

export function RoutineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = useUiStore((state) => state.today);
  const selected = useUiStore((state) => state.selectedDate) ?? today;
  const selectDate = useUiStore((state) => state.selectDate);
  const weekStart = useSettingsStore((state) => state.settings.week_start);
  const timeFormat = useSettingsStore((state) => state.settings.time_format);
  const day = useRoutineDay(selected, today);

  const [sheet, setSheet] = useState<OpenSheet>(null);
  const [target, setTarget] = useState<TaskSheetTarget>({
    key: 0,
    date: selected,
    task: null,
    lastRepeat: null,
  });
  const opened = useRef(0);

  // The date the loaded data belongs to. It trails the selection by one read.
  const date = day?.date ?? selected;
  const items = useMemo(
    () => (day ? orderForDay(itemsOn(day.tasks, day.occurrences, day.date)) : []),
    [day],
  );
  const carried = useMemo(
    () => (day && day.date === today ? carriedOver(day.tasks, day.occurrences, today) : []),
    [day, today],
  );
  const progress = progressOf(items);
  const lastRepeat = day?.lastRepeat ?? null;

  const openTask = useCallback(
    (task: Task | null) => {
      opened.current += 1;
      setTarget({ key: opened.current, date, task, lastRepeat });
      setSheet('task');
    },
    [date, lastRepeat],
  );
  const toggle = useCallback(
    (task: Task, done: boolean) => void toggleTask(task, date, done),
    [date],
  );
  const close = useCallback(() => setSheet(null), []);

  // The + button in the tab bar opens a new task.
  const addTaskRequested = useUiStore((state) => state.addTaskRequested);
  useEffect(() => {
    if (!addTaskRequested) return;
    useUiStore.getState().requestAddTask(false);
    openTask(null);
  }, [addTaskRequested, openTask]);

  // The review reminder opens today's review.
  const reviewRequested = useUiStore((state) => state.reviewRequested);
  useEffect(() => {
    if (!reviewRequested) return;
    useUiStore.getState().requestReview(false);
    selectDate(today);
    setSheet('review');
  }, [reviewRequested, selectDate, today]);

  const renderItem: ListRenderItem<DayItem> = useCallback(
    ({ item, index }) => (
      <TaskItem
        task={item.task}
        done={item.done}
        order={CARDS_ABOVE + index}
        first={index === 0}
        last={index === items.length - 1}
        timeFormat={timeFormat}
        onToggle={toggle}
        onOpen={openTask}
      />
    ),
    [timeFormat, toggle, openTask, items.length],
  );

  const startFocus = (task: Task, on: DateString) => {
    setSheet(null);
    router.push(focusRoute(task.id, on));
  };

  const timer = day?.timer ?? null;
  const [weekday, dayAndMonth] = formatFullDate(today).split(', ');

  const above = (
    <View style={styles.above}>
      <Canopy bleed caption={weekday} title={dayAndMonth ?? ''}>
        <Rise order={0}>
          <RankCard />
        </Rise>
        <Rise order={1}>
          <WeekStrip selected={selected} today={today} weekStart={weekStart} onSelect={selectDate} />
        </Rise>
      </Canopy>
      <Rise order={2}>
        <DayHeading
          title={date === today ? 'Today' : formatShortDate(date)}
          progress={progress}
          onTemplates={() => setSheet('templates')}
          onReview={items.length > 0 && date <= today ? () => setSheet('review') : undefined}
        />
      </Rise>
      {timer ? (
        <Card style={styles.timer}>
          <Icon name="timer" size={size.iconSmall} color="primaryText" />
          <Text style={styles.timerText}>A focus session is open.</Text>
          <Button
            small
            label="Open"
            accessibilityLabel="Open focus session"
            onPress={() => router.push(focusRoute(timer.taskId, timer.occurrenceDate))}
          />
        </Card>
      ) : null}
      {carried.length > 0 ? (
        <Rise order={CARDS_ABOVE}>
          <CarriedOverCard
            tasks={carried}
            onMove={(task) => void carryToToday(task)}
            onDismiss={(task) => void dismissOccurrence(task, addDaysTo(today, -1))}
          />
        </Rise>
      ) : null}
    </View>
  );

  return (
    <>
      <Screen tabbed deepTop scroll="none">
        <FlatList
          data={items}
          keyExtractor={(item) => `${date}:${item.task.id}`}
          renderItem={renderItem}
          CellRendererComponent={SlidingCell}
          ListHeaderComponent={above}
          ListEmptyComponent={
            day ? (
              <EmptyState
                icon="calendar"
                message="No tasks for this day."
                actionLabel="Add a task"
                onAction={() => openTask(null)}
              />
            ) : undefined
          }
          contentContainerStyle={[styles.list, { paddingBottom: tabBarClearance + insets.bottom }]}
        />
      </Screen>
      <TaskSheet visible={sheet === 'task'} target={target} onClose={close} onFocus={startFocus} />
      <TemplatesSheet visible={sheet === 'templates'} date={date} dayItems={items} onClose={close} />
      <ReviewSheet visible={sheet === 'review'} date={date} progress={progress} onClose={close} />
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: screenPadding, gap: gap.card },
  above: { gap: spacing.md },
  timer: { flexDirection: 'row', alignItems: 'center', gap: gap.card, paddingVertical: spacing.sm },
  timerText: { flex: 1 },
});
