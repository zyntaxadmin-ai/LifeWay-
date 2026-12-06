import type { DateString } from './dates';

export type Rank = { name: string; threshold: number };

/** Ten ranks in order. The thresholds are plain constants and can be edited here. */
export const RANKS: readonly Rank[] = [
  { name: 'Warrior', threshold: 0 },
  { name: 'Elite', threshold: 300 },
  { name: 'Master', threshold: 800 },
  { name: 'Grand Master', threshold: 1500 },
  { name: 'Epic', threshold: 2500 },
  { name: 'Legend', threshold: 4000 },
  { name: 'Mythic', threshold: 6000 },
  { name: 'Mythical Honor', threshold: 8500 },
  { name: 'Mythical Glory', threshold: 11500 },
  { name: 'Mythical Immortal', threshold: 15000 },
];

/** Aura a player may fall below a rank's threshold before the rank is lost. */
export const DEMOTION_BUFFER = 50;

const LAST_RANK = RANKS.length - 1;

export function rankAt(index: number): Rank {
  return RANKS[Math.min(LAST_RANK, Math.max(0, index))]!;
}

/**
 * The rank after the total changes. A rank is reached at its threshold and kept
 * until the total falls more than the buffer below it, so one bad day cannot
 * drop it.
 */
export function rankAfter(current: number, total: number): number {
  let index = Math.min(LAST_RANK, Math.max(0, current));
  while (index < LAST_RANK && total >= RANKS[index + 1]!.threshold) index += 1;
  while (index > 0 && total < RANKS[index]!.threshold - DEMOTION_BUFFER) index -= 1;
  return index;
}

/** The net change of one day, after the daily caps. */
export type DayDelta = { date: DateString; delta: number };

export type AuraDay = { date: DateString; total: number; rank: number };

export type AuraState = {
  total: number;
  rank: number;
  /** One entry for each day that had a change, oldest first. */
  days: AuraDay[];
};

export const EMPTY_AURA: AuraState = { total: 0, rank: 0, days: [] };

/**
 * Adds up the days in date order. The total never goes below zero: each day is
 * applied to the running total and the result is floored, so a long bad run
 * cannot build a debt that hides later progress.
 */
export function foldAura(deltas: readonly DayDelta[]): AuraState {
  const ordered = [...deltas].sort((a, b) => a.date.localeCompare(b.date));
  let total = 0;
  let rank = 0;
  const days: AuraDay[] = [];
  for (const { date, delta } of ordered) {
    total = Math.max(0, total + delta);
    rank = rankAfter(rank, total);
    days.push({ date, total, rank });
  }
  return { total, rank, days };
}

/** The total at the end of each date. Dates before the first change are zero. */
export function auraSeries(state: AuraState, dates: readonly DateString[]): number[] {
  let pointer = -1;
  return dates.map((date) => {
    while (pointer + 1 < state.days.length && state.days[pointer + 1]!.date <= date) pointer += 1;
    return pointer < 0 ? 0 : state.days[pointer]!.total;
  });
}

export type RankProgress = {
  name: string;
  total: number;
  next: Rank | null;
  /** Aura still needed for the next rank. 0 at the top. */
  toNext: number;
  /** 0 to 1 */
  fraction: number;
};

export function rankProgress(total: number, rank: number): RankProgress {
  const current = rankAt(rank);
  const next = rank >= LAST_RANK ? null : rankAt(rank + 1);
  if (!next) return { name: current.name, total, next: null, toNext: 0, fraction: 1 };
  const span = next.threshold - current.threshold;
  const fraction = Math.min(1, Math.max(0, (total - current.threshold) / span));
  return { name: current.name, total, next, toNext: Math.max(0, next.threshold - total), fraction };
}

/** 1500 becomes '1,500'. */
export function formatAura(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** '260 to Grand Master', or a plain line at the top rank. */
export function toNextText(progress: RankProgress): string {
  return progress.next
    ? `${formatAura(progress.toNext)} to ${progress.next.name}`
    : 'Highest rank reached';
}
