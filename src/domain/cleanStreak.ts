import { addDaysTo, lastDates, type DateString } from './dates';
import type { QuitLog, TimeOfDay } from './types';

/** Unmarked past days this recent are still waiting to be marked. */
export const MARK_WINDOW_DAYS = 7;
export const RATE_DAYS = 30;
export const MILESTONES = [3, 7, 14, 30, 60, 90] as const;
export const PATTERN_MIN_SLIPS = 5;
const PATTERN_MIN_COUNT = 3;
const PATTERN_MIN_SHARE = 0.4;
const PATTERN_MAX_SENTENCES = 2;

/** `unmarked` is a tracked past day or today with no entry. */
export type CleanDayState = 'clean' | 'slip' | 'unmarked' | 'untracked' | 'future';

export type QuitLogsByDate = ReadonlyMap<DateString, QuitLog>;

export function quitLogsByDate(logs: readonly QuitLog[]): QuitLogsByDate {
  return new Map(logs.map((log) => [log.date, log]));
}

/**
 * The first tracked day. An entry before the stored start, or a clock set back
 * to before it, moves the start earlier so nothing is hidden.
 */
export function firstTrackedDate(
  start: DateString,
  logs: readonly QuitLog[],
  today: DateString,
): DateString {
  return logs.reduce(
    (first, log) => (log.date < first ? log.date : first),
    today < start ? today : start,
  );
}

export function cleanDayState(
  byDate: QuitLogsByDate,
  first: DateString,
  date: DateString,
  today: DateString,
): CleanDayState {
  if (date > today) return 'future';
  const log = byDate.get(date);
  if (log) return log.status;
  return date < first ? 'untracked' : 'unmarked';
}

/**
 * Clean days in each run from the first tracked day to today. A slip ends a run,
 * and so does a day left unmarked for more than the window. Today and the days
 * inside the window neither add to a run nor end it.
 */
function runs(logs: readonly QuitLog[], start: DateString, today: DateString): number[] {
  const byDate = quitLogsByDate(logs);
  const windowStart = addDaysTo(today, -MARK_WINDOW_DAYS);
  const result = [0];
  for (let date = firstTrackedDate(start, logs, today); date <= today; date = addDaysTo(date, 1)) {
    const status = byDate.get(date)?.status;
    if (status === 'clean') result[result.length - 1] = (result[result.length - 1] ?? 0) + 1;
    else if (status === 'slip' || date < windowStart) result.push(0);
  }
  return result;
}

export function currentCleanStreak(
  logs: readonly QuitLog[],
  start: DateString,
  today: DateString,
): number {
  return runs(logs, start, today).at(-1) ?? 0;
}

export function bestCleanStreak(
  logs: readonly QuitLog[],
  start: DateString,
  today: DateString,
): number {
  return Math.max(...runs(logs, start, today));
}

export function totalCleanDays(logs: readonly QuitLog[], today: DateString): number {
  return logs.filter((log) => log.status === 'clean' && log.date <= today).length;
}

/** Percent of the tracked days in the last 30 that are marked clean. */
export function cleanRate(logs: readonly QuitLog[], start: DateString, today: DateString): number {
  const byDate = quitLogsByDate(logs);
  const first = firstTrackedDate(start, logs, today);
  const tracked = lastDates(today, RATE_DAYS).filter((date) => date >= first);
  const clean = tracked.filter((date) => byDate.get(date)?.status === 'clean').length;
  return tracked.length === 0 ? 0 : Math.round((clean / tracked.length) * 100);
}

/** Tracked days among the last seven before today with no entry, newest first. */
export function unmarkedDays(
  logs: readonly QuitLog[],
  start: DateString,
  today: DateString,
): DateString[] {
  const byDate = quitLogsByDate(logs);
  const first = firstTrackedDate(start, logs, today);
  return lastDates(addDaysTo(today, -1), MARK_WINDOW_DAYS)
    .filter((date) => date >= first && !byDate.has(date))
    .reverse();
}

export const TIMES_OF_DAY: readonly { value: TimeOfDay; label: string }[] = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'late_night', label: 'Late night' },
];

export const MOODS = ['Bored', 'Stressed', 'Lonely', 'Tired', 'Anxious'] as const;
export const TRIGGERS = ['Phone', 'Social media', 'Being alone', 'Conflict', 'Free time'] as const;
export const PLACES = ['Bedroom', 'Bathroom', 'Home', 'Work', 'Outside'] as const;
export const DETAIL_MAX = 40;

const TIME_SENTENCES: Record<TimeOfDay, string> = {
  morning: 'Most slips happen in the morning.',
  afternoon: 'Most slips happen in the afternoon.',
  evening: 'Most slips happen in the evening.',
  late_night: 'Most slips happen late at night.',
};

/** The value that stands out among `total` slips, as it was first written. */
function standout(values: readonly (string | null)[], total: number): string | null {
  const counts = new Map<string, { value: string; count: number }>();
  for (const value of values) {
    if (!value) continue;
    const key = value.toLowerCase();
    const entry = counts.get(key) ?? { value, count: 0 };
    counts.set(key, { ...entry, count: entry.count + 1 });
  }
  const top = [...counts.values()].sort((a, b) => b.count - a.count)[0];
  return top && top.count >= PATTERN_MIN_COUNT && top.count / total >= PATTERN_MIN_SHARE
    ? top.value
    : null;
}

/** At most two plain sentences, from five or more slips that have details. */
export function patternSentences(logs: readonly QuitLog[]): string[] {
  const slips = logs.filter(
    (log) => log.status === 'slip' && (log.timeOfDay || log.trigger || log.place),
  );
  if (slips.length < PATTERN_MIN_SLIPS) return [];
  const time = standout(slips.map((slip) => slip.timeOfDay), slips.length) as TimeOfDay | null;
  const trigger = standout(slips.map((slip) => slip.trigger), slips.length);
  const place = standout(slips.map((slip) => slip.place), slips.length);
  return [
    time ? TIME_SENTENCES[time] : null,
    trigger ? `Common trigger: ${trigger}.` : null,
    place ? `Common place: ${place}.` : null,
  ]
    .filter((sentence): sentence is string => sentence !== null)
    .slice(0, PATTERN_MAX_SENTENCES);
}

export function nextMilestone(streak: number): number | null {
  return MILESTONES.find((milestone) => milestone > streak) ?? null;
}

export type SlipDetails = Pick<QuitLog, 'timeOfDay' | 'mood' | 'trigger' | 'place'>;

export const NO_DETAILS: SlipDetails = { timeOfDay: null, mood: null, trigger: null, place: null };

const tidy = (value: string | null): string | null => value?.trim().slice(0, DETAIL_MAX) || null;

export function cleanLog(existing: QuitLog | undefined, date: DateString, now: number): QuitLog {
  if (existing?.status === 'clean') return existing;
  return { date, status: 'clean', ...NO_DETAILS, note: null, createdAt: now };
}

/** A slip replaces a clean mark. Without new details, an earlier slip is kept. */
export function slipLog(
  existing: QuitLog | undefined,
  date: DateString,
  now: number,
  details?: SlipDetails,
): QuitLog {
  const base: QuitLog =
    existing?.status === 'slip'
      ? existing
      : { date, status: 'slip', ...NO_DETAILS, note: null, createdAt: now };
  if (!details) return base;
  return {
    ...base,
    timeOfDay: details.timeOfDay,
    mood: tidy(details.mood),
    trigger: tidy(details.trigger),
    place: tidy(details.place),
  };
}
