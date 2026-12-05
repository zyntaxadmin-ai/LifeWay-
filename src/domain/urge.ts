export const BREATHE_IN_MS = 4_000;
export const BREATHE_OUT_MS = 6_000;
export const BREATHE_MS = 60_000;
export const WAIT_MS = 10 * 60_000;
/** A finished session older than this is dropped, and a new one starts. */
const STALE_MS = 60 * 60_000;

/**
 * A run of urge mode. Both steps follow from one start time, so it stays right
 * in the background and after the app is closed.
 */
export type UrgeSession = {
  startedAt: number;
  /** When breathing gives way to the wait. Skipping brings it forward. */
  waitFrom: number;
  /** Replacement actions ticked during this session. */
  checked: string[];
};

export type UrgeView =
  | { step: 'breathe'; remainingMs: number; breath: 'in' | 'out'; breathRemainingMs: number }
  | { step: 'wait'; remainingMs: number }
  | { step: 'over'; remainingMs: 0 };

export function startUrge(now: number): UrgeSession {
  return { startedAt: now, waitFrom: now + BREATHE_MS, checked: [] };
}

export function urgeView(session: UrgeSession, now: number): UrgeView {
  // A clock set backwards must not add time.
  const at = Math.max(now, session.startedAt);
  if (at < session.waitFrom) {
    const inCycle = (at - session.startedAt) % (BREATHE_IN_MS + BREATHE_OUT_MS);
    const breath = inCycle < BREATHE_IN_MS ? 'in' : 'out';
    return {
      step: 'breathe',
      remainingMs: session.waitFrom - at,
      breath,
      breathRemainingMs:
        breath === 'in' ? BREATHE_IN_MS - inCycle : BREATHE_IN_MS + BREATHE_OUT_MS - inCycle,
    };
  }
  const left = session.waitFrom + WAIT_MS - at;
  return left > 0 ? { step: 'wait', remainingMs: left } : { step: 'over', remainingMs: 0 };
}

export function skipBreathing(session: UrgeSession, now: number): UrgeSession {
  return now < session.waitFrom ? { ...session, waitFrom: Math.max(now, session.startedAt) } : session;
}

export function toggleChecked(session: UrgeSession, id: string): UrgeSession {
  const checked = session.checked.includes(id)
    ? session.checked.filter((entry) => entry !== id)
    : [...session.checked, id];
  return { ...session, checked };
}

export function isStale(session: UrgeSession, now: number): boolean {
  return now - (session.waitFrom + WAIT_MS) > STALE_MS;
}

export function parseUrge(raw: string | null): UrgeSession | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<UrgeSession>;
    const valid =
      Number.isFinite(value.startedAt) &&
      Number.isFinite(value.waitFrom) &&
      Array.isArray(value.checked) &&
      value.checked.every((id) => typeof id === 'string');
    return valid ? (value as UrgeSession) : null;
  } catch {
    return null;
  }
}

export const ACTION_MAX = 60;

/** The ids with one item moved a place up or down. */
export function moveItem(ids: readonly string[], id: string, direction: -1 | 1): string[] {
  const result = [...ids];
  const from = result.indexOf(id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= result.length) return result;
  result.splice(from, 1);
  result.splice(to, 0, id);
  return result;
}
