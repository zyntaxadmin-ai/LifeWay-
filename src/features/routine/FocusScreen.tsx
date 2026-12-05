import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { getDatabase } from '@/db/client';
import { listTasks } from '@/db/repositories/tasksRepository';
import { isDateString } from '@/domain/dates';
import {
  clampFocusMinutes,
  FOCUS_MAX_MINUTES,
  FOCUS_MIN_MINUTES,
  FOCUS_STEP_MINUTES,
  formatCountdown,
  isFinished,
  isPaused,
  remainingMs,
  startTimer,
  type FocusTimer,
} from '@/domain/focusTimer';
import type { Task } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Button, Card, ProgressBar, Rise, Screen, Stepper, Text, TopBar } from '@/ui/components';
import { radius, shadow, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';
import { newId } from '@/utils/id';

import { NO_TASK } from './focusRoute';
import { begin, endSession, loadActiveTimer, recordFinished, togglePause } from './focusSession';

const REFRESH_MS = 250;

type State =
  | { phase: 'loading' }
  | { phase: 'missing' }
  | { phase: 'setup'; task: Task }
  | { phase: 'timer'; timer: FocusTimer };

/** The clock, read often enough for a countdown while `running`. */
function useNow(running: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const read = () => setNow(Date.now());
    read();
    const appState = AppState.addEventListener('change', read);
    const interval = running ? setInterval(read, REFRESH_MS) : null;
    return () => {
      appState.remove();
      if (interval) clearInterval(interval);
    };
  }, [running]);
  return now;
}

function StayAwake() {
  useKeepAwake();
  return null;
}

export function FocusScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ taskId: string; date?: string }>();
  const today = useUiStore((state) => state.today);
  const defaultMinutes = useSettingsStore((state) => state.settings.focus_default_minutes);
  const date = isDateString(params.date) ? params.date : today;
  const taskId = params.taskId === NO_TASK ? null : params.taskId;

  const [state, setState] = useState<State>({ phase: 'loading' });
  const [minutes, setMinutes] = useState(() => clampFocusMinutes(defaultMinutes));
  const busy = useRef(false);
  const recorded = useRef<string | null>(null);

  const timer = state.phase === 'timer' ? state.timer : null;
  const now = useNow(!!timer && !isPaused(timer));
  const left = timer ? remainingMs(timer, now) : 0;
  const finished = !!timer && isFinished(timer, now);
  const running = !!timer && !finished && !isPaused(timer);

  useEffect(() => {
    let current = true;
    const load = async () => {
      let active = await loadActiveTimer();
      // A finished session of another task has nothing left to wait for.
      if (active && active.taskId !== taskId && isFinished(active, Date.now())) {
        await endSession(active.id);
        active = null;
      }
      if (active) {
        if (current) setState({ phase: 'timer', timer: active });
        return;
      }
      const task = (await listTasks(await getDatabase())).find((entry) => entry.id === taskId);
      if (current) setState(task ? { phase: 'setup', task } : { phase: 'missing' });
    };
    load().catch(() => {
      if (current) setState({ phase: 'missing' });
    });
    return () => {
      current = false;
    };
  }, [taskId]);

  useEffect(() => {
    if (timer && finished && recorded.current !== timer.id) {
      recorded.current = timer.id;
      void recordFinished(timer);
    }
  }, [timer, finished]);

  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/routine');
  }, [router]);

  const once = async (action: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    await action();
    busy.current = false;
  };

  const start = (task: Task) =>
    once(async () => {
      const next = startTimer({
        id: newId(),
        taskId: task.id,
        title: task.title,
        occurrenceDate: date,
        minutes,
        now: Date.now(),
      });
      if (await begin(next)) setState({ phase: 'timer', timer: next });
    });

  const pauseOrResume = (id: string) =>
    once(async () => {
      const next = await togglePause(id);
      if (next) setState({ phase: 'timer', timer: next });
    });

  const end = (id: string, markDone: boolean) =>
    once(async () => {
      if (await endSession(id, markDone)) leave();
    });

  let footer = null;
  if (state.phase === 'setup') {
    footer = <Button label="Start" onPress={() => void start(state.task)} />;
  } else if (timer && finished) {
    footer = (
      <>
        {timer.taskId ? (
          <Button label="Mark task done" onPress={() => void end(timer.id, true)} />
        ) : null}
        <Button variant="outline" label="Close" onPress={() => void end(timer.id, false)} />
      </>
    );
  } else if (timer) {
    footer = (
      <>
        <Button label={isPaused(timer) ? 'Resume' : 'Pause'} onPress={() => void pauseOrResume(timer.id)} />
        <Button variant="outline" label="Stop" onPress={() => void end(timer.id, false)} />
      </>
    );
  } else if (state.phase === 'missing') {
    footer = <Button variant="outline" label="Close" onPress={leave} />;
  }

  return (
    <Screen header={<TopBar title="Focus" showBack />} footer={footer}>
      {state.phase === 'missing' ? <Text>This task is no longer there.</Text> : null}
      {state.phase === 'setup' ? (
        <>
          <Rise order={0}>
            <Hero>
              <Text variant="sectionHeading" color="onPrimary">
                {state.task.title}
              </Text>
              <Text variant="numberLarge" color="onPrimary" style={styles.countdown}>
                {formatCountdown(minutes * 60_000)}
              </Text>
            </Hero>
          </Rise>
          <Rise order={1}>
            <Card style={styles.minutes}>
              <Text variant="taskTitle" style={styles.minutesLabel}>
                Minutes
              </Text>
              <Stepper
                label="minutes"
                value={String(minutes)}
                canDecrease={minutes > FOCUS_MIN_MINUTES}
                canIncrease={minutes < FOCUS_MAX_MINUTES}
                // Steps land on multiples of five.
                onDecrease={() =>
                  setMinutes(clampFocusMinutes(Math.ceil(minutes / FOCUS_STEP_MINUTES - 1) * FOCUS_STEP_MINUTES))
                }
                onIncrease={() =>
                  setMinutes(clampFocusMinutes(Math.floor(minutes / FOCUS_STEP_MINUTES + 1) * FOCUS_STEP_MINUTES))
                }
              />
            </Card>
          </Rise>
        </>
      ) : null}
      {timer ? (
        <>
          <Rise order={0}>
            <Hero>
              <Text variant="sectionHeading" color="onPrimary">
                {timer.title}
              </Text>
              <Text
                variant="numberLarge"
                color="onPrimary"
                accessibilityRole="timer"
                accessibilityLabel={`${formatCountdown(left)} remaining`}
                style={styles.countdown}
              >
                {formatCountdown(left)}
              </Text>
              <ProgressBar
                onDeep
                progress={1 - left / (timer.plannedSeconds * 1000)}
                accessibilityLabel="Time passed"
              />
              {finished ? (
                <Text color="onPrimary" accessibilityLiveRegion="polite">
                  Focus session finished.
                </Text>
              ) : null}
              {!finished && isPaused(timer) ? (
                <Text variant="caption" color="onDeepMuted">
                  Paused
                </Text>
              ) : null}
            </Hero>
          </Rise>
          {timer.taskId !== taskId ? (
            <Text variant="caption">This session was already running.</Text>
          ) : null}
        </>
      ) : null}
      {running ? <StayAwake /> : null}
    </Screen>
  );
}

/** The deep blue card that holds the countdown. */
function Hero({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.hero, shadow.hero, { backgroundColor: colors.deep }]}>{children}</View>;
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.large, padding: spacing.lg, gap: spacing.md },
  countdown: { fontVariant: ['tabular-nums'] },
  minutes: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  minutesLabel: { flex: 1 },
});
