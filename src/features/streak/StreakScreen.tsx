import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import {
  bestCleanStreak,
  cleanDayState,
  cleanRate,
  currentCleanStreak,
  firstTrackedDate,
  patternSentences,
  quitLogsByDate,
  totalCleanDays,
  unmarkedDays,
  type CleanDayState,
  type SlipDetails,
} from '@/domain/cleanStreak';
import { addMonthsTo, monthOf, type DateString, type MonthString } from '@/domain/dates';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { selectStreakOpen, useLockStore } from '@/store/lockStore';
import { Button, Card, Dialog, EmptyState, Rise, Screen, Text, TopBar } from '@/ui/components';
import { MonthCalendar, type DayMark } from '@/ui/components/MonthCalendar';
import { spacing } from '@/ui/theme';

import { clearDay, markClean, markSlip } from './actions';
import { Milestones } from './Milestones';
import { StreakHero } from './StreakHero';
import { StreakSheet, type StreakSheetTarget } from './StreakSheet';
import { StreakStats } from './StreakStats';
import { UnmarkedCard } from './UnmarkedCard';
import { useStreak } from './useStreak';

const MARKS: Record<CleanDayState, DayMark> = {
  clean: 'filled',
  slip: 'slip',
  unmarked: 'empty',
  untracked: 'empty',
  future: 'empty',
};

const SPOKEN: Partial<Record<CleanDayState, string>> = {
  clean: 'clean',
  slip: 'slip',
  unmarked: 'not marked',
};

function StreakContent() {
  const router = useRouter();
  const today = useUiStore((state) => state.today);
  const weekStart = useSettingsStore((state) => state.settings.week_start);
  const data = useStreak();

  // null follows the current month, so a new month appears at midnight.
  const [pickedMonth, setPickedMonth] = useState<MonthString | null>(null);
  const month = pickedMonth ?? monthOf(today);
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<StreakSheetTarget>({ key: 0, date: today, view: 'day' });
  const opened = useRef(0);
  /** The day on which a slip was just saved, to show the restart line. */
  const [restartedOn, setRestartedOn] = useState<DateString | null>(null);
  /** A slip day waiting for the user to confirm that it should become clean. */
  const [confirming, setConfirming] = useState<DateString | null>(null);

  const openSheet = (date: DateString, view: StreakSheetTarget['view']) => {
    opened.current += 1;
    setTarget({ key: opened.current, date, view });
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);

  if (!data) {
    return (
      <Screen tabbed header={<TopBar title="Streak" showActions />}>
        {null}
      </Screen>
    );
  }

  const { habit, logs } = data;
  const start = habit.trackingStartDate;
  const byDate = quitLogsByDate(logs);
  const first = firstTrackedDate(start, logs, today);
  const current = currentCleanStreak(logs, start, today);
  const unmarked = unmarkedDays(logs, start, today);
  const patterns = patternSentences(logs);
  const name = habit.nameHidden ? null : (habit.displayName ?? habit.name);
  const stateOf = (date: DateString) => cleanDayState(byDate, first, date, today);

  const clean = async (date: DateString) => {
    setRestartedOn(null);
    if (await markClean(date)) close();
  };
  const requestClean = (date: DateString) => {
    if (byDate.get(date)?.status === 'slip') setConfirming(date);
    else void clean(date);
  };
  const saveSlip = async (date: DateString, details: SlipDetails) => {
    if (!(await markSlip(date, details))) return;
    setRestartedOn(today);
    close();
  };
  const clear = async (date: DateString) => {
    setRestartedOn(null);
    if (await clearDay(date)) close();
  };

  return (
    <>
      <Screen tabbed header={<TopBar title="Streak" subtitle={name ?? undefined} showActions />}>
        <Rise order={0}>
          <StreakHero
            key={today}
            streak={current}
            log={byDate.get(today)}
            restarted={restartedOn === today}
            onClean={() => requestClean(today)}
            onSlip={() => openSheet(today, 'slip')}
          />
        </Rise>
        <Rise order={1}>
          <Button
            variant="outlinePrimary"
            label="Urge mode"
            onPress={() => router.push('/urge')}
            style={styles.urge}
          />
        </Rise>
        {unmarked.length > 0 ? (
          <Rise order={2}>
            <UnmarkedCard
              dates={unmarked}
              onClean={(date) => void clean(date)}
              onSlip={(date) => void markSlip(date)}
            />
          </Rise>
        ) : null}
        <Rise order={3}>
          <StreakStats
            current={current}
            best={bestCleanStreak(logs, start, today)}
            total={totalCleanDays(logs, today)}
            rate={cleanRate(logs, start, today)}
          />
        </Rise>
        <Rise order={4}>
          <Card>
            <MonthCalendar
              month={month}
              weekStart={weekStart}
              today={today}
              markFor={(date) => MARKS[stateOf(date)]}
              describe={(date) => SPOKEN[stateOf(date)]}
              isDisabled={(date) => date > today || date < first}
              onPressDay={(date) => openSheet(date, 'day')}
              onPreviousMonth={() => setPickedMonth(addMonthsTo(month, -1))}
              onNextMonth={() => {
                const next = addMonthsTo(month, 1);
                setPickedMonth(next === monthOf(today) ? null : next);
              }}
            />
          </Card>
        </Rise>
        {patterns.length > 0 ? (
          <Rise order={5}>
            <Card style={styles.patterns}>
              <Text variant="sectionHeading" accessibilityRole="header">
                Patterns
              </Text>
              {patterns.map((sentence) => (
                <Text key={sentence}>{sentence}</Text>
              ))}
            </Card>
          </Rise>
        ) : null}
        <Rise order={6}>
          <Milestones streak={current} />
        </Rise>
      </Screen>
      <StreakSheet
        visible={open}
        target={target}
        log={byDate.get(target.date)}
        onClean={requestClean}
        onSaveSlip={(date, details) => void saveSlip(date, details)}
        onClear={(date) => void clear(date)}
        onClose={close}
      />
      <Dialog
        visible={confirming !== null}
        title="Replace the slip with a clean day?"
        onClose={() => setConfirming(null)}
        actions={[
          { label: 'Cancel', onPress: () => setConfirming(null) },
          {
            label: 'Mark clean',
            quiet: true,
            onPress: () => {
              if (confirming) void clean(confirming);
              setConfirming(null);
            },
          },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  urge: { alignSelf: 'stretch' },
  patterns: { gap: spacing.xs },
});

/**
 * The Streak tab. With its own lock on, nothing about the streak is read or drawn
 * until it is opened, and it closes again after the app was in the background or
 * the user was away from the tab for a minute.
 */
export function StreakScreen() {
  const router = useRouter();
  const lockOn = useSettingsStore((state) => state.settings.streak_lock_enabled);
  const open = useLockStore(selectStreakOpen);

  useFocusEffect(
    useCallback(() => {
      useLockStore.getState().enterStreak(Date.now());
      return () => useLockStore.getState().leaveStreak(Date.now());
    }, []),
  );

  if (lockOn && !open) {
    return (
      <Screen tabbed header={<TopBar title="Streak" showActions />}>
        <EmptyState message="Streak is locked." actionLabel="Unlock" onAction={() => router.push('/lock')} />
      </Screen>
    );
  }
  return <StreakContent />;
}
