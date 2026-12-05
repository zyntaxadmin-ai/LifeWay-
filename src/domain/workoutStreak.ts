import {
  addDaysTo,
  daysBetween,
  monthOf,
  weekStartOf,
  type DateString,
  type WeekStart,
} from './dates';
import type { WorkoutLog, WorkoutType } from './types';

/** `missed` is a past day with no entry, after the first log. */
export type WorkoutDayState = 'done' | 'rest' | 'missed' | 'empty' | 'future';

export type LogsByDate = ReadonlyMap<DateString, WorkoutLog>;

export function logsByDate(logs: readonly WorkoutLog[]): LogsByDate {
  return new Map(logs.map((log) => [log.date, log]));
}

export function firstLogDate(logs: readonly WorkoutLog[]): DateString | null {
  return logs.reduce<DateString | null>(
    (first, log) => (first === null || log.date < first ? log.date : first),
    null,
  );
}

export function workoutDayState(
  byDate: LogsByDate,
  first: DateString | null,
  date: DateString,
  today: DateString,
): WorkoutDayState {
  const log = byDate.get(date);
  if (log) return log.status;
  if (date > today) return 'future';
  return first !== null && date > first && date < today ? 'missed' : 'empty';
}

/**
 * Done days in the unbroken run ending today. A rest day neither adds nor
 * breaks. A past day with no entry breaks; today without one does not.
 */
export function currentStreak(logs: readonly WorkoutLog[], today: DateString): number {
  const byDate = logsByDate(logs);
  const first = firstLogDate(logs);
  if (first === null) return 0;
  let count = 0;
  for (let date = today; date >= first; date = addDaysTo(date, -1)) {
    const log = byDate.get(date);
    if (log) {
      if (log.status === 'done') count += 1;
    } else if (date !== today) {
      break;
    }
  }
  return count;
}

/** The longest run in all history, by the same rules. */
export function longestStreak(logs: readonly WorkoutLog[]): number {
  const ordered = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let run = 0;
  let previous: DateString | null = null;
  for (const log of ordered) {
    if (previous !== null && daysBetween(previous, log.date) > 1) run = 0;
    if (log.status === 'done') run += 1;
    longest = Math.max(longest, run);
    previous = log.date;
  }
  return longest;
}

export function doneInMonth(logs: readonly WorkoutLog[], today: DateString): number {
  const month = monthOf(today);
  return logs.filter((log) => log.status === 'done' && monthOf(log.date) === month).length;
}

export type WeekCount = { start: DateString; count: number };

/** Done days per week for the last `weeks` weeks, oldest first, this week last. */
export function weeklyCounts(
  logs: readonly WorkoutLog[],
  today: DateString,
  weekStart: WeekStart,
  weeks = 12,
): WeekCount[] {
  const thisWeek = weekStartOf(today, weekStart);
  const counts = new Map<DateString, number>();
  for (const log of logs) {
    if (log.status !== 'done') continue;
    const start = weekStartOf(log.date, weekStart);
    counts.set(start, (counts.get(start) ?? 0) + 1);
  }
  return Array.from({ length: weeks }, (_, index) => {
    const start = addDaysTo(thisWeek, (index - weeks + 1) * 7);
    return { start, count: counts.get(start) ?? 0 };
  });
}

export function doneThisWeek(
  logs: readonly WorkoutLog[],
  today: DateString,
  weekStart: WeekStart,
): number {
  return weeklyCounts(logs, today, weekStart, 1)[0]?.count ?? 0;
}

export const WORKOUT_TYPES: readonly { value: WorkoutType; label: string }[] = [
  { value: 'gym', label: 'Gym' },
  { value: 'run', label: 'Run' },
  { value: 'home', label: 'Home' },
  { value: 'sports', label: 'Sports' },
];

export type WorkoutFilter = 'all' | WorkoutType;

/** Newest first. */
export function filterHistory(logs: readonly WorkoutLog[], filter: WorkoutFilter): WorkoutLog[] {
  return logs
    .filter((log) => filter === 'all' || (log.status === 'done' && log.type === filter))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const DURATION_PRESETS = [15, 30, 45, 60] as const;
export const DURATION_STEP = 5;
export const DURATION_MAX = 600;
export const WORKOUT_NOTE_MAX = 80;

/** Moves a duration by one step. Zero minutes means no duration. */
export function stepDuration(minutes: number | null, direction: 1 | -1): number | null {
  const next = Math.min(DURATION_MAX, (minutes ?? 0) + direction * DURATION_STEP);
  return next > 0 ? next : null;
}

export type WorkoutDetails = Pick<WorkoutLog, 'type' | 'durationMin' | 'note'>;

/**
 * The entry for a day after its status is chosen. Choosing the same status again
 * keeps what was there; a different one replaces the entry.
 */
export function logFor(
  existing: WorkoutLog | undefined,
  date: DateString,
  status: WorkoutLog['status'],
  now: number,
): WorkoutLog {
  if (existing?.status === status) return existing;
  return { date, status, type: null, durationMin: null, note: null, createdAt: now };
}

export function withDetails(log: WorkoutLog, details: WorkoutDetails): WorkoutLog {
  const note = details.note?.trim().slice(0, WORKOUT_NOTE_MAX) || null;
  return { ...log, type: details.type, durationMin: details.durationMin, note };
}
