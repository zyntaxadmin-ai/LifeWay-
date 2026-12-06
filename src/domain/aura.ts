import { datesInRange, toDateString, type DateString } from './dates';
import { itemsOn } from './recurrence';
import type { DayDelta } from './rank';
import type { FeatureId, QuitLog, Task, TaskOccurrence, WorkoutLog } from './types';

/** Aura values. They are plain constants so they can be tuned in one place. */
export const POINTS = {
  task: 10,
  importantTask: 15,
  workoutDay: 20,
  cleanDay: 15,
  taskMissed: -5,
  importantTaskMissed: -10,
  workoutMissed: -10,
  slip: -5,
} as const;

export const DAILY_GAIN_CAP = 60;
export const DAILY_LOSS_CAP = 30;

export type AuraSource = 'task' | 'task_missed' | 'workout' | 'workout_missed' | 'clean' | 'slip';

/** Which kind of entry a point event belongs to. Also the order used when a cap trims a day. */
const SOURCE_ORDER: Record<AuraSource, number> = {
  slip: 0,
  workout: 1,
  clean: 2,
  task: 3,
  workout_missed: 4,
  task_missed: 5,
};

export type PointEvent = {
  date: DateString;
  source: AuraSource;
  /** The task id for task events, otherwise empty. */
  ref: string;
  delta: number;
};

export const eventKey = (event: Pick<PointEvent, 'date' | 'source' | 'ref'>): string =>
  `${event.date}|${event.source}|${event.ref}`;

export type AuraInput = {
  tasks: readonly Task[];
  occurrences: readonly TaskOccurrence[];
  workoutLogs: readonly WorkoutLog[];
  quitLogs: readonly QuitLog[];
  /** Features that are on now. A feature that is off never costs points. */
  features: readonly FeatureId[];
  /** The day a feature was last switched on. Days before it never cost points. */
  from: Partial<Record<FeatureId, DateString>>;
  today: DateString;
};

function earliest(values: readonly (DateString | null)[]): DateString | null {
  return values.reduce<DateString | null>(
    (first, value) => (value !== null && (first === null || value < first) ? value : first),
    null,
  );
}

/** The first day anything could earn or cost points. */
function startDate(input: AuraInput): DateString | null {
  return earliest([
    ...input.tasks.map((task) => (task.repeatType === 'once' ? task.oneTimeDate : task.startDate)),
    ...input.occurrences.map((row) => row.date),
    ...input.workoutLogs.map((log) => log.date),
    ...input.quitLogs.map((log) => log.date),
  ]);
}

/** Trims a day so that gains and losses stay inside the caps. The order is fixed. */
export function applyCaps(events: readonly PointEvent[]): PointEvent[] {
  const ordered = [...events].sort(
    (a, b) => SOURCE_ORDER[a.source] - SOURCE_ORDER[b.source] || a.ref.localeCompare(b.ref),
  );
  let gained = 0;
  let lost = 0;
  const result: PointEvent[] = [];
  for (const event of ordered) {
    if (event.delta > 0) {
      const allowed = Math.min(event.delta, DAILY_GAIN_CAP - gained);
      if (allowed > 0) {
        gained += allowed;
        result.push({ ...event, delta: allowed });
      }
    } else if (event.delta < 0) {
      const allowed = Math.min(-event.delta, DAILY_LOSS_CAP - lost);
      if (allowed > 0) {
        lost += allowed;
        result.push({ ...event, delta: -allowed });
      }
    }
  }
  return result;
}

const createdOn = (task: Task): DateString => toDateString(new Date(task.createdAt));

/**
 * Every point event from the first day to today, worked out from the logs.
 * Gains count for today as soon as they happen. Losses are charged only once a
 * day has closed, so today never costs anything.
 */
export function computeEvents(input: AuraInput): PointEvent[] {
  const first = startDate(input);
  if (first === null || first > input.today) return [];

  const occurrencesByDate = new Map<DateString, TaskOccurrence[]>();
  for (const row of input.occurrences) {
    const list = occurrencesByDate.get(row.date);
    if (list) list.push(row);
    else occurrencesByDate.set(row.date, [row]);
  }
  const workoutByDate = new Map(input.workoutLogs.map((log) => [log.date, log]));
  const quitByDate = new Map(input.quitLogs.map((log) => [log.date, log]));
  const firstWorkout = earliest(input.workoutLogs.map((log) => log.date));

  const routineOn = input.features.includes('routine');
  const workoutOn = input.features.includes('workout');
  const routineFrom = input.from.routine ?? first;
  const workoutFrom = input.from.workout ?? first;

  const all: PointEvent[] = [];
  for (const date of datesInRange(first, input.today)) {
    const day: PointEvent[] = [];
    const closed = date < input.today;

    for (const { task, done } of itemsOn(input.tasks, occurrencesByDate.get(date) ?? [], date)) {
      const important = task.priority === 'important';
      if (done) {
        day.push({
          date,
          source: 'task',
          ref: task.id,
          delta: important ? POINTS.importantTask : POINTS.task,
        });
      } else if (closed && routineOn && date >= routineFrom && createdOn(task) <= date) {
        day.push({
          date,
          source: 'task_missed',
          ref: task.id,
          delta: important ? POINTS.importantTaskMissed : POINTS.taskMissed,
        });
      }
    }

    const workout = workoutByDate.get(date);
    if (workout?.status === 'done') {
      day.push({ date, source: 'workout', ref: '', delta: POINTS.workoutDay });
    } else if (
      !workout &&
      closed &&
      workoutOn &&
      date >= workoutFrom &&
      firstWorkout !== null &&
      date > firstWorkout
    ) {
      day.push({ date, source: 'workout_missed', ref: '', delta: POINTS.workoutMissed });
    }

    const quit = quitByDate.get(date);
    if (quit?.status === 'clean') day.push({ date, source: 'clean', ref: '', delta: POINTS.cleanDay });
    if (quit?.status === 'slip') day.push({ date, source: 'slip', ref: '', delta: POINTS.slip });

    all.push(...applyCaps(day));
  }
  return all;
}

/** The net change of each day that has events. */
export function dailyDeltas(events: readonly Pick<PointEvent, 'date' | 'delta'>[]): DayDelta[] {
  const sums = new Map<DateString, number>();
  for (const event of events) sums.set(event.date, (sums.get(event.date) ?? 0) + event.delta);
  return [...sums.entries()].map(([date, delta]) => ({ date, delta }));
}

export type EventDiff = {
  insert: PointEvent[];
  update: PointEvent[];
  remove: PointEvent[];
};

/** What has to change in storage so that it holds exactly the wanted events. */
export function diffEvents(
  stored: readonly PointEvent[],
  wanted: readonly PointEvent[],
): EventDiff {
  const have = new Map(stored.map((event) => [eventKey(event), event]));
  const diff: EventDiff = { insert: [], update: [], remove: [] };
  for (const event of wanted) {
    const existing = have.get(eventKey(event));
    if (!existing) diff.insert.push(event);
    else if (existing.delta !== event.delta) diff.update.push(event);
    have.delete(eventKey(event));
  }
  diff.remove = [...have.values()];
  return diff;
}

/** The plain list shown on the Rank screen, written from the constants above. */
export const AURA_RULES: readonly { label: string; value: string }[] = [
  { label: 'Task done', value: `+${POINTS.task}` },
  { label: 'Important task done', value: `+${POINTS.importantTask}` },
  { label: 'Workout day', value: `+${POINTS.workoutDay}` },
  { label: 'Clean day', value: `+${POINTS.cleanDay}` },
  { label: 'Rest day', value: '0' },
  { label: 'Task not done when the day closes', value: `${POINTS.taskMissed}` },
  { label: 'Important task not done', value: `${POINTS.importantTaskMissed}` },
  { label: 'Past day with no workout or rest day', value: `${POINTS.workoutMissed}` },
  { label: 'Slip', value: `${POINTS.slip}` },
  { label: 'Most gained in a day', value: `+${DAILY_GAIN_CAP}` },
  { label: 'Most lost in a day', value: `-${DAILY_LOSS_CAP}` },
];
