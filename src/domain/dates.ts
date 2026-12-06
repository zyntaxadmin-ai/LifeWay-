import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  format,
  getDay,
  getDaysInMonth,
  startOfDay,
} from 'date-fns';

/** A local calendar date, 'YYYY-MM-DD'. */
export type DateString = string;
/** A local calendar month, 'YYYY-MM'. */
export type MonthString = string;
/** A time of day, 'HH:mm'. */
export type TimeString = string;
export type WeekStart = 'mon' | 'sun' | 'sat';
export type TimeFormat = '12' | '24';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function toDateString(value: Date): DateString {
  return format(value, 'yyyy-MM-dd');
}

/**
 * The Date for a calendar date, set to local noon so that a daylight saving
 * change at midnight can never move it to a neighbouring day.
 */
export function parseDate(date: DateString): Date {
  const match = DATE_PATTERN.exec(date);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const parsed = new Date(year, month - 1, day, 12);
    if (parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day) {
      return parsed;
    }
  }
  throw new RangeError(`Not a calendar date: ${date}`);
}

export function isDateString(value: unknown): value is DateString {
  if (typeof value !== 'string') return false;
  try {
    parseDate(value);
    return true;
  } catch {
    return false;
  }
}

export function isTimeString(value: unknown): value is TimeString {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

/** Today on the device clock. Read it each time; never cache it. */
export function today(now: Date = new Date()): DateString {
  return toDateString(now);
}

export function addDaysTo(date: DateString, amount: number): DateString {
  return toDateString(addDays(parseDate(date), amount));
}

/** Calendar days from `from` to `to`. Negative when `to` is earlier. */
export function daysBetween(from: DateString, to: DateString): number {
  return differenceInCalendarDays(parseDate(to), parseDate(from));
}

/** Every date from `start` to `end`, both included. */
export function datesInRange(start: DateString, end: DateString): DateString[] {
  const length = daysBetween(start, end) + 1;
  return Array.from({ length: Math.max(0, length) }, (_, index) => addDaysTo(start, index));
}

/** `count` dates ending on `end`, oldest first. */
export function lastDates(end: DateString, count: number): DateString[] {
  return datesInRange(addDaysTo(end, 1 - count), end);
}

/** 0 is Monday and 6 is Sunday, matching the bits of a task's weekday mask. */
export function weekdayIndex(date: DateString): number {
  return (getDay(parseDate(date)) + 6) % 7;
}

const WEEK_START_INDEX: Record<WeekStart, number> = { mon: 0, sat: 5, sun: 6 };

export function weekStartOf(date: DateString, weekStart: WeekStart): DateString {
  const offset = (weekdayIndex(date) - WEEK_START_INDEX[weekStart] + 7) % 7;
  return addDaysTo(date, -offset);
}

export function weekDates(date: DateString, weekStart: WeekStart): DateString[] {
  const first = weekStartOf(date, weekStart);
  return datesInRange(first, addDaysTo(first, 6));
}

export const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

const INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export function weekdayInitials(weekStart: WeekStart): string[] {
  const first = WEEK_START_INDEX[weekStart];
  return Array.from({ length: 7 }, (_, index) => INITIALS[(first + index) % 7] ?? '');
}

export function monthOf(date: DateString): MonthString {
  return date.slice(0, 7);
}

export function addMonthsTo(month: MonthString, amount: number): MonthString {
  return monthOf(toDateString(addMonths(parseDate(`${month}-01`), amount)));
}

/** Weeks of a month. Cells outside the month are null. */
export function monthGrid(month: MonthString, weekStart: WeekStart): (DateString | null)[][] {
  const first = `${month}-01`;
  const leading = daysBetween(weekStartOf(first, weekStart), first);
  const length = getDaysInMonth(parseDate(first));
  const cells: (DateString | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length }, (_, index) => addDaysTo(first, index)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
}

export function dayOfMonth(date: DateString): number {
  return parseDate(date).getDate();
}

/** 'Friday, 4 December' */
export function formatFullDate(date: DateString): string {
  return format(parseDate(date), 'EEEE, d MMMM');
}

/** '5 Dec 2026', for a moment in time such as the last backup. */
export function formatDayFromTime(time: number): string {
  return format(new Date(time), 'd MMM yyyy');
}

/** 'December 2026' */
export function formatMonthTitle(month: MonthString): string {
  return format(parseDate(`${month}-01`), 'MMMM yyyy');
}

export function formatTime(time: TimeString, timeFormat: TimeFormat): string {
  const match = TIME_PATTERN.exec(time);
  if (!match) throw new RangeError(`Not a time of day: ${time}`);
  if (timeFormat === '24') return time;
  const hours = Number(match[1]);
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** '7 AM' or '07:00', for a group of tasks in the same hour. */
export function formatHour(hour: number, timeFormat: TimeFormat): string {
  if (timeFormat === '24') return toTimeString(hour, 0);
  return `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function toTimeString(hours: number, minutes: number): TimeString {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function timeParts(time: TimeString): { hours: number; minutes: number } {
  const match = TIME_PATTERN.exec(time);
  if (!match) throw new RangeError(`Not a time of day: ${time}`);
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

/** '4 Dec' */
export function formatShortMonthDay(date: DateString): string {
  return format(parseDate(date), 'd MMM');
}

/** 'Fri 4 December' */
export function formatShortDate(date: DateString): string {
  return format(parseDate(date), 'EEE d MMMM');
}

/** The next full hour as 'HH:00'. After 23:00 it wraps to '00:00'. */
export function nextFullHour(now: Date = new Date()): TimeString {
  return `${String((now.getHours() + 1) % 24).padStart(2, '0')}:00`;
}

export function msUntilNextMidnight(now: Date = new Date()): number {
  return startOfDay(addDays(now, 1)).getTime() - now.getTime();
}

/** Minutes east of UTC. A change means the zone or daylight saving moved. */
export function timezoneOffsetMinutes(now: Date = new Date()): number {
  return 0 - now.getTimezoneOffset();
}
