import { currentCleanStreak } from './cleanStreak';
import { addDaysTo, lastDates, type DateString } from './dates';
import { itemsOn, progressOf, type Progress } from './recurrence';
import type { FeatureId, QuitLog, Task, TaskOccurrence, WorkoutLog } from './types';

export type Period = 'week' | 'month';

/** The last seven days or the last thirty, ending today. */
export const PERIOD_DAYS: Record<Period, number> = { week: 7, month: 30 };

export const PERIODS: readonly { value: Period; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

/** Comparisons look at this many days, so they work even in the week view. */
export const COMPARE_DAYS = 90;
/** Days with planned tasks needed before any comparison is made. */
export const MIN_DAYS_FOR_COMPARISON = 14;
/** Days needed in each group being compared. */
export const MIN_GROUP_DAYS = 3;
/** Points of completion that count as a difference. */
export const MIN_DIFFERENCE = 10;

export type InsightsData = {
  tasks: readonly Task[];
  occurrences: readonly TaskOccurrence[];
  workoutLogs: readonly WorkoutLog[];
  quitLogs: readonly QuitLog[];
  /** null until Streak tracking has started. */
  quitStart: DateString | null;
};

export type InsightsContext = {
  data: InsightsData;
  /** The dates of the period, oldest first. */
  dates: readonly DateString[];
  today: DateString;
  period: Period;
};

/** One block on the Insights screen: a number, a caption and a thin line chart. */
export type InsightsSection = {
  id: FeatureId | 'aura';
  title: string;
  value: string;
  caption: string;
  values: (number | null)[];
  /** A fixed top of the chart axis. */
  max?: number;
  /** What a screen reader says for the chart. */
  label: string;
};

export type InsightsProvider = (context: InsightsContext) => InsightsSection;

export const periodDates = (period: Period, today: DateString): DateString[] =>
  lastDates(today, PERIOD_DAYS[period]);

export const periodWord = (period: Period): string => (period === 'week' ? 'this week' : 'this month');

const percent = ({ done, total }: Progress): number => Math.round((done / total) * 100);

/** Done and planned tasks for each date that has any planned task. */
export function completionByDate(
  data: Pick<InsightsData, 'tasks' | 'occurrences'>,
  dates: readonly DateString[],
): Map<DateString, Progress> {
  const byDate = new Map<DateString, TaskOccurrence[]>();
  for (const row of data.occurrences) {
    const list = byDate.get(row.date);
    if (list) list.push(row);
    else byDate.set(row.date, [row]);
  }
  const result = new Map<DateString, Progress>();
  for (const date of dates) {
    const progress = progressOf(itemsOn(data.tasks, byDate.get(date) ?? [], date));
    if (progress.total > 0) result.set(date, progress);
  }
  return result;
}

export type RoutineSummary = { rate: number | null; values: (number | null)[] };

/** Done divided by planned over the dates. Days without tasks leave a gap in the line. */
export function routineSummary(
  data: Pick<InsightsData, 'tasks' | 'occurrences'>,
  dates: readonly DateString[],
): RoutineSummary {
  const days = completionByDate(data, dates);
  let done = 0;
  let total = 0;
  for (const progress of days.values()) {
    done += progress.done;
    total += progress.total;
  }
  return {
    rate: total === 0 ? null : percent({ done, total }),
    values: dates.map((date) => {
      const progress = days.get(date);
      return progress ? percent(progress) : null;
    }),
  };
}

export type WorkoutSummary = { days: number; values: number[] };

/** Done days in the period, and the running count after each date. */
export function workoutSummary(logs: readonly WorkoutLog[], dates: readonly DateString[]): WorkoutSummary {
  const doneDates = new Set(logs.filter((log) => log.status === 'done').map((log) => log.date));
  let days = 0;
  const values = dates.map((date) => {
    if (doneDates.has(date)) days += 1;
    return days;
  });
  return { days, values };
}

export type CleanSummary = { cleanDays: number; streak: number; values: (number | null)[] };

/** Clean days in the period, today's streak, and the streak at the end of each date. */
export function cleanSummary(
  logs: readonly QuitLog[],
  start: DateString | null,
  dates: readonly DateString[],
  today: DateString,
): CleanSummary {
  if (start === null) return { cleanDays: 0, streak: 0, values: dates.map(() => null) };
  const inPeriod = new Set(dates);
  const cleanDays = logs.filter((log) => log.status === 'clean' && inPeriod.has(log.date)).length;
  return {
    cleanDays,
    streak: currentCleanStreak(logs, start, today),
    values: dates.map((date) =>
      date < start ? null : currentCleanStreak(logs.filter((log) => log.date <= date), start, date),
    ),
  };
}

const average = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

export type ObservationInput = {
  data: InsightsData;
  features: readonly FeatureId[];
  today: DateString;
  period: Period;
  /** False while the Streak lock is on and has not been opened. */
  streakVisible: boolean;
};

/**
 * Completion on the days in `group` against the other days, in points.
 * null when either side has too few days.
 */
function difference(
  rates: ReadonlyMap<DateString, number>,
  inGroup: (date: DateString) => boolean,
): number | null {
  const group: number[] = [];
  const others: number[] = [];
  for (const [date, rate] of rates) (inGroup(date) ? group : others).push(rate);
  if (group.length < MIN_GROUP_DAYS || others.length < MIN_GROUP_DAYS) return null;
  return average(group) - average(others);
}

/**
 * One plain sentence. Comparisons come first and need at least 14 days with
 * planned tasks; otherwise a fact about the period.
 */
export function observation(input: ObservationInput): string {
  const { data, features, today, period, streakVisible } = input;
  const routine = features.includes('routine');
  const workout = features.includes('workout');
  const streak = features.includes('streak') && streakVisible;
  const word = periodWord(period);

  if (routine) {
    const progress = completionByDate(data, lastDates(today, COMPARE_DAYS));
    if (progress.size >= MIN_DAYS_FOR_COMPARISON) {
      const rates = new Map([...progress].map(([date, value]) => [date, percent(value)]));
      if (workout) {
        const workoutDays = new Set(
          data.workoutLogs.filter((log) => log.status === 'done').map((log) => log.date),
        );
        const gap = difference(rates, (date) => workoutDays.has(date));
        if (gap !== null && gap >= MIN_DIFFERENCE) {
          return 'Routine completion is higher on workout days.';
        }
      }
      if (streak) {
        const slipDays = new Set(
          data.quitLogs.filter((log) => log.status === 'slip').map((log) => addDaysTo(log.date, 1)),
        );
        const gap = difference(rates, (date) => slipDays.has(date));
        if (gap !== null && gap <= -MIN_DIFFERENCE) {
          return 'Routine completion is lower on days after a slip.';
        }
      }
    }
    const rate = routineSummary(data, periodDates(period, today)).rate;
    if (rate !== null) return `Routine completion was ${rate} percent ${word}.`;
  }

  if (workout) {
    const { days } = workoutSummary(data.workoutLogs, periodDates(period, today));
    if (days > 0) return `You worked out on ${days} ${days === 1 ? 'day' : 'days'} ${word}.`;
  }

  if (streak) {
    const { cleanDays } = cleanSummary(data.quitLogs, data.quitStart, periodDates(period, today), today);
    if (cleanDays > 0) return `${cleanDays} clean ${cleanDays === 1 ? 'day' : 'days'} ${word}.`;
  }

  return 'Nothing logged yet.';
}
