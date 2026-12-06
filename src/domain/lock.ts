export const PIN_LENGTH = 4;
/** Wrong PINs in one round before a wait starts. */
export const ATTEMPTS_PER_ROUND = 5;
export const FIRST_WAIT_MS = 30_000;
export const MAX_WAIT_MS = 6 * 60 * 60 * 1000;
/** Wrong PINs before "Forgot PIN" appears. */
export const FORGOT_AFTER = 3;
/** The app locks again when it returns after this long in the background. */
export const APP_RELOCK_MS = 30_000;
/** The Streak tab asks again after this long away from it. */
export const STREAK_RELOCK_MS = 60_000;

export type LockState = { failures: number; lockedUntil: number };

export const FRESH_LOCK_STATE: LockState = { failures: 0, lockedUntil: 0 };

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/**
 * Records a wrong PIN. Every fifth one starts a wait: 30 seconds after the
 * first round, then double for each round after it.
 */
export function afterFailure(state: LockState, now: number): LockState {
  const failures = state.failures + 1;
  if (failures % ATTEMPTS_PER_ROUND !== 0) return { failures, lockedUntil: state.lockedUntil };
  const round = failures / ATTEMPTS_PER_ROUND;
  const wait = Math.min(MAX_WAIT_MS, FIRST_WAIT_MS * 2 ** (round - 1));
  return { failures, lockedUntil: now + wait };
}

/** Milliseconds left to wait. 0 when a PIN can be tried. */
export function waitRemainingMs(state: LockState, now: number): number {
  return Math.max(0, state.lockedUntil - now);
}

export const waitSeconds = (ms: number): number => Math.ceil(ms / 1000);

export const showsForgot = (state: LockState): boolean => state.failures >= FORGOT_AFTER;

export function parseLockState(raw: string | null): LockState {
  try {
    const value: unknown = JSON.parse(raw ?? '');
    if (typeof value !== 'object' || value === null) return FRESH_LOCK_STATE;
    const { failures, lockedUntil } = value as Record<string, unknown>;
    return Number.isInteger(failures) && (failures as number) >= 0 && Number.isFinite(lockedUntil)
      ? { failures: failures as number, lockedUntil: lockedUntil as number }
      : FRESH_LOCK_STATE;
  } catch {
    return FRESH_LOCK_STATE;
  }
}

/** Whether `since` is long enough ago. A time in the future counts as long ago. */
export function awayLongEnough(since: number | null, now: number, limit: number): boolean {
  return since === null || now < since || now - since > limit;
}

/** The next PIN digits after a key press. */
export function typeDigit(current: string, digit: string): string {
  return current.length >= PIN_LENGTH || !/^\d$/.test(digit) ? current : current + digit;
}

/**
 * Whether the Streak tab is still open. It closes when the app goes to the
 * background, and when the user has been away from the tab for over a minute.
 */
export function streakStillOpen(open: boolean, leftAt: number | null, now: number): boolean {
  return open && (leftAt === null || !awayLongEnough(leftAt, now, STREAK_RELOCK_MS));
}
