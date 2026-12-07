import { addDaysTo, parseDate, timeParts, weekdayIndex, type DateString, type TimeString } from './dates';
import { itemsOn } from './recurrence';
import type { Weekday } from './settings';
import type { FeatureId, Task, TaskOccurrence } from './types';

export const WINDOW_DAYS = 7;
export const MAX_SCHEDULED = 60;
/** Every notification this plan schedules has an identifier with this prefix. */
export const ID_PREFIX = 'lw:';
/** The backup reminder is skipped when a backup is newer than this. */
export const BACKUP_FRESH_MS = 6 * 24 * 60 * 60 * 1000;

export type NotificationChannel = 'routine' | 'workout' | 'streak';
export type NotificationTarget = 'routine' | 'review' | 'workout' | 'streak' | 'backup';

export type PlannedNotification = {
  id: string;
  /** When it fires, in milliseconds. */
  at: number;
  channel: NotificationChannel;
  title: string;
  body: string;
  target: NotificationTarget;
};

export type PlanInput = {
  now: number;
  today: DateString;
  features: readonly FeatureId[];
  tasks: readonly Task[];
  /** Occurrences for the whole window. */
  occurrences: readonly TaskOccurrence[];
  /** Whether today already has a workout entry (done or rest). */
  workoutLoggedToday: boolean;
  settings: {
    notif_routine: boolean;
    notif_workout: boolean;
    notif_streak: boolean;
    review_enabled: boolean;
    review_time: TimeString;
    workout_reminder_time: TimeString;
    streak_reminder_time: TimeString;
    notif_backup: boolean;
    backup_day: Weekday;
    backup_time: TimeString;
    last_backup_at: number | null;
    quiet_start: TimeString;
    quiet_end: TimeString;
  };
};

const WEEKDAY_INDEX: Record<Weekday, number> = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };

/** The moment a local date and time of day happen, on the device clock. */
export function momentOf(date: DateString, time: TimeString): number {
  const day = parseDate(date);
  const { hours, minutes } = timeParts(time);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes).getTime();
}

const minutesOf = (time: TimeString): number => {
  const { hours, minutes } = timeParts(time);
  return hours * 60 + minutes;
};

/**
 * Moves a moment that falls inside quiet hours to the end of quiet hours. Quiet
 * hours may span midnight. When start and end are equal there are none.
 */
export function afterQuietHours(at: number, start: TimeString, end: TimeString): number {
  const from = minutesOf(start);
  const to = minutesOf(end);
  if (from === to) return at;
  const moment = new Date(at);
  const minute = moment.getHours() * 60 + moment.getMinutes();
  const spans = from > to;
  const quiet = spans ? minute >= from || minute < to : minute >= from && minute < to;
  if (!quiet) return at;
  // Late evening part of a span ends tomorrow morning; every other case ends today.
  const endsTomorrow = spans && minute >= from;
  const date = new Date(moment.getFullYear(), moment.getMonth(), moment.getDate() + (endsTomorrow ? 1 : 0));
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(to / 60), to % 60).getTime();
}

/**
 * Every reminder for the next seven days, soonest first and never more than 60.
 * Done and dismissed tasks are skipped, and so are moments that have passed.
 */
export function planNotifications(input: PlanInput): PlannedNotification[] {
  const { settings, features, now, today } = input;
  const planned: PlannedNotification[] = [];

  const add = (item: Omit<PlannedNotification, 'at'> & { date: DateString; time: TimeString }) => {
    const { date, time, ...rest } = item;
    const at = afterQuietHours(momentOf(date, time), settings.quiet_start, settings.quiet_end);
    if (at > now) planned.push({ ...rest, at });
  };

  for (let offset = 0; offset < WINDOW_DAYS; offset += 1) {
    const date = addDaysTo(today, offset);

    if (features.includes('routine') && settings.notif_routine) {
      for (const { task, done } of itemsOn(input.tasks, input.occurrences, date)) {
        if (done || !task.reminder) continue;
        add({
          id: `${ID_PREFIX}task:${date}:${task.id}`,
          channel: 'routine',
          title: 'Routine',
          body: task.title,
          target: 'routine',
          date,
          time: task.time,
        });
      }
    }

    if (features.includes('routine') && settings.review_enabled) {
      add({
        id: `${ID_PREFIX}review:${date}`,
        channel: 'routine',
        title: 'Routine',
        body: 'Review your day.',
        target: 'review',
        date,
        time: settings.review_time,
      });
    }

    if (features.includes('workout') && settings.notif_workout && !(offset === 0 && input.workoutLoggedToday)) {
      add({
        id: `${ID_PREFIX}workout:${date}`,
        channel: 'workout',
        title: 'Workout',
        body: "Log today's workout.",
        target: 'workout',
        date,
        time: settings.workout_reminder_time,
      });
    }

    // Neutral on purpose: it never names the habit.
    if (features.includes('streak') && settings.notif_streak) {
      add({
        id: `${ID_PREFIX}streak:${date}`,
        channel: 'streak',
        title: 'Life Line',
        body: 'Time to check in.',
        target: 'streak',
        date,
        time: settings.streak_reminder_time,
      });
    }

    if (settings.notif_backup && weekdayIndex(date) === WEEKDAY_INDEX[settings.backup_day]) {
      const at = momentOf(date, settings.backup_time);
      const recent = settings.last_backup_at !== null && at - settings.last_backup_at < BACKUP_FRESH_MS;
      if (!recent) {
        add({
          id: `${ID_PREFIX}backup:${date}`,
          channel: 'routine',
          title: 'Life Line',
          body: 'Back up your data.',
          target: 'backup',
          date,
          time: settings.backup_time,
        });
      }
    }
  }

  return planned.sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)).slice(0, MAX_SCHEDULED);
}
