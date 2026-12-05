import { isDateString, type DateString } from './dates';

export const FOCUS_MIN_MINUTES = 5;
export const FOCUS_MAX_MINUTES = 120;
export const FOCUS_STEP_MINUTES = 5;

/**
 * A focus session in progress. It is stored, so it survives the app being
 * closed. Time left comes from the end timestamp, never from counting ticks.
 */
export type FocusTimer = {
  /** Also the id of the saved focus_sessions row, so saving twice is harmless. */
  id: string;
  taskId: string | null;
  title: string;
  /** The day the task was opened from, used by "Mark task done". */
  occurrenceDate: DateString;
  plannedSeconds: number;
  startedAt: number;
  /** Set while running, null while paused. */
  endsAt: number | null;
  /** Time left at the moment of pausing. */
  pausedMs: number;
  notificationId: string | null;
};

export function startTimer(input: {
  id: string;
  taskId: string | null;
  title: string;
  occurrenceDate: DateString;
  minutes: number;
  now: number;
}): FocusTimer {
  const plannedSeconds = Math.round(input.minutes * 60);
  return {
    id: input.id,
    taskId: input.taskId,
    title: input.title,
    occurrenceDate: input.occurrenceDate,
    plannedSeconds,
    startedAt: input.now,
    endsAt: input.now + plannedSeconds * 1000,
    pausedMs: 0,
    notificationId: null,
  };
}

export function remainingMs(timer: FocusTimer, now: number): number {
  const left = timer.endsAt === null ? timer.pausedMs : timer.endsAt - now;
  // A clock set backwards must not add time to the session.
  return Math.min(timer.plannedSeconds * 1000, Math.max(0, left));
}

export function isPaused(timer: FocusTimer): boolean {
  return timer.endsAt === null;
}

export function isFinished(timer: FocusTimer, now: number): boolean {
  return remainingMs(timer, now) === 0;
}

export function pauseTimer(timer: FocusTimer, now: number): FocusTimer {
  if (isPaused(timer) || isFinished(timer, now)) return timer;
  return { ...timer, endsAt: null, pausedMs: remainingMs(timer, now), notificationId: null };
}

export function resumeTimer(timer: FocusTimer, now: number): FocusTimer {
  if (!isPaused(timer)) return timer;
  return { ...timer, endsAt: now + timer.pausedMs, pausedMs: 0 };
}

export function elapsedSeconds(timer: FocusTimer, now: number): number {
  return Math.round(timer.plannedSeconds - remainingMs(timer, now) / 1000);
}

/** 'M:SS', or 'H:MM:SS' from an hour up. Part seconds round up. */
export function formatCountdown(ms: number): string {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

export function clampFocusMinutes(minutes: number): number {
  return Math.min(FOCUS_MAX_MINUTES, Math.max(FOCUS_MIN_MINUTES, Math.round(minutes)));
}

export function parseTimer(raw: string | null): FocusTimer | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<FocusTimer>;
    const valid =
      typeof value.id === 'string' &&
      (value.taskId === null || typeof value.taskId === 'string') &&
      typeof value.title === 'string' &&
      isDateString(value.occurrenceDate) &&
      Number.isFinite(value.plannedSeconds) &&
      Number.isFinite(value.startedAt) &&
      (value.endsAt === null || Number.isFinite(value.endsAt)) &&
      Number.isFinite(value.pausedMs) &&
      (value.notificationId === null || typeof value.notificationId === 'string');
    return valid ? (value as FocusTimer) : null;
  } catch {
    return null;
  }
}
