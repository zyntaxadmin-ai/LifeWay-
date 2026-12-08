import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  addMonthsTo,
  formatShortMonthDay,
  monthOf,
  type DateString,
  type MonthString,
} from '@/domain/dates';
import type { WorkoutLog } from '@/domain/types';
import {
  currentStreak,
  doneInMonth,
  doneThisWeek,
  filterHistory,
  firstLogDate,
  logsByDate,
  longestStreak,
  weeklyCounts,
  WORKOUT_TYPES,
  workoutDayState,
  type WorkoutDayState,
  type WorkoutFilter,
} from '@/domain/workoutStreak';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Canopy, Card, Chip, EmptyState, Rise, Screen, Text } from '@/ui/components';
import { BarChart } from '@/ui/components/BarChart';
import { MonthCalendar, type DayMark } from '@/ui/components/MonthCalendar';
import { gap, screenPadding, spacing, tabBarClearance } from '@/ui/theme';

import { clearWorkout, setWorkoutStatus } from './actions';
import { HistoryRow } from './HistoryRow';
import { StatsCard } from './StatsCard';
import { TodayCard } from './TodayCard';
import { useWorkoutLogs } from './useWorkoutLogs';
import { WorkoutSheet, type WorkoutSheetTarget } from './WorkoutSheet';

const FILTERS: readonly { value: WorkoutFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...WORKOUT_TYPES,
];

const MARKS: Record<WorkoutDayState, DayMark> = {
  done: 'filled',
  rest: 'outlined',
  missed: 'empty',
  empty: 'empty',
  future: 'empty',
};

const SPOKEN: Partial<Record<WorkoutDayState, string>> = {
  done: 'done',
  rest: 'rest day',
  missed: 'no entry',
};

export function WorkoutScreen() {
  const insets = useSafeAreaInsets();
  const today = useUiStore((state) => state.today);
  const weekStart = useSettingsStore((state) => state.settings.week_start);
  const goal = useSettingsStore((state) => state.settings.weekly_workout_goal);
  const logs = useWorkoutLogs();

  // null follows the current month, so a new month appears at midnight.
  const [pickedMonth, setPickedMonth] = useState<MonthString | null>(null);
  const month = pickedMonth ?? monthOf(today);
  const [filter, setFilter] = useState<WorkoutFilter>('all');
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<WorkoutSheetTarget>({ key: 0, date: today, view: 'day' });
  const opened = useRef(0);

  const byDate = useMemo(() => logsByDate(logs ?? []), [logs]);
  const first = useMemo(() => firstLogDate(logs ?? []), [logs]);
  const stats = useMemo(
    () => ({
      current: currentStreak(logs ?? [], today),
      longest: longestStreak(logs ?? []),
      month: doneInMonth(logs ?? [], today),
      week: doneThisWeek(logs ?? [], today, weekStart),
    }),
    [logs, today, weekStart],
  );
  const weeks = useMemo(
    () =>
      weeklyCounts(logs ?? [], today, weekStart).map((week) => ({
        label: formatShortMonthDay(week.start),
        value: week.count,
      })),
    [logs, today, weekStart],
  );
  const history = useMemo(() => filterHistory(logs ?? [], filter), [logs, filter]);

  const openSheet = useCallback((date: DateString, view: WorkoutSheetTarget['view']) => {
    opened.current += 1;
    setTarget({ key: opened.current, date, view });
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const openLog = useCallback(
    (log: WorkoutLog) => openSheet(log.date, log.status === 'done' ? 'details' : 'day'),
    [openSheet],
  );
  const renderItem: ListRenderItem<WorkoutLog> = useCallback(
    ({ item }) => <HistoryRow log={item} onOpen={openLog} />,
    [openLog],
  );

  const chooseToday = async (status: WorkoutLog['status']) => {
    if ((await setWorkoutStatus(today, status)) && status === 'done') openSheet(today, 'details');
  };

  const above = logs ? (
    <View style={styles.above}>
      <Canopy bleed title="Workout">
        <Rise order={0}>
          <TodayCard
            key={today}
            log={byDate.get(today)}
            week={stats.week}
            goal={goal}
            onChoose={(status) => void chooseToday(status)}
            onClear={() => void clearWorkout(today)}
            onDetails={() => openSheet(today, 'details')}
          />
        </Rise>
      </Canopy>
      <Rise order={1}>
        <StatsCard current={stats.current} longest={stats.longest} month={stats.month} />
      </Rise>
      <Rise order={2}>
        <Card>
          <MonthCalendar
            month={month}
            weekStart={weekStart}
            today={today}
            markFor={(date) => MARKS[workoutDayState(byDate, first, date, today)]}
            describe={(date) => SPOKEN[workoutDayState(byDate, first, date, today)]}
            isDisabled={(date) => date > today}
            onPressDay={(date) => openSheet(date, 'day')}
            onPreviousMonth={() => setPickedMonth(addMonthsTo(month, -1))}
            onNextMonth={() => {
              const next = addMonthsTo(month, 1);
              setPickedMonth(next === monthOf(today) ? null : next);
            }}
          />
        </Card>
      </Rise>
      <Rise order={3}>
        <Card style={styles.chart}>
          <Text variant="sectionHeading" accessibilityRole="header">
            Workouts per week
          </Text>
          <BarChart
            data={weeks}
            labelEvery={4}
            accessibilityLabel={`Workouts per week, last 12 weeks, oldest first: ${weeks
              .map((week) => week.value)
              .join(', ')}`}
          />
        </Card>
      </Rise>
      <View>
        <Text variant="sectionHeading" accessibilityRole="header">
          History
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={filter === option.value}
              onPress={() => setFilter(option.value)}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  ) : undefined;

  return (
    <>
      <Screen tabbed deepTop scroll="none">
        <FlatList
          data={history}
          keyExtractor={(log) => log.date}
          renderItem={renderItem}
          ListHeaderComponent={above}
          ListEmptyComponent={
            logs ? (
              <EmptyState
                icon="workout"
                message={filter === 'all' ? 'Nothing logged yet.' : 'No workouts of this type.'}
              />
            ) : undefined
          }
          contentContainerStyle={[styles.list, { paddingBottom: tabBarClearance + insets.bottom }]}
        />
      </Screen>
      <WorkoutSheet visible={open} target={target} log={byDate.get(target.date)} onClose={close} />
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: screenPadding, gap: gap.card },
  above: { gap: spacing.md },
  chart: { gap: spacing.md },
  filters: { columnGap: gap.tight },
});
