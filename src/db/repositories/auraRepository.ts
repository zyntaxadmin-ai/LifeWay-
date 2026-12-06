import type { DateString } from '@/domain/dates';
import type { AuraSource, EventDiff, PointEvent } from '@/domain/aura';
import type { FeatureId } from '@/domain/types';

import type { Database } from '../types';

type Row = { date: string; source: AuraSource; ref: string; delta: number };

export async function listPointEvents(db: Database): Promise<PointEvent[]> {
  const rows = await db.getAllAsync<Row>('SELECT date, source, ref, delta FROM point_events', []);
  return rows.map((row) => ({
    date: row.date,
    source: row.source,
    ref: row.ref,
    delta: row.delta,
  }));
}

/** The net change of each day, without reading every event. */
export async function readDayTotals(
  db: Database,
): Promise<{ date: DateString; delta: number }[]> {
  return db.getAllAsync<{ date: string; delta: number }>(
    'SELECT date, SUM(delta) AS delta FROM point_events GROUP BY date ORDER BY date',
    [],
  );
}

/**
 * Brings storage to exactly the wanted events in one transaction. Unchanged rows
 * are not touched, and the key makes a repeated write harmless.
 */
export async function applyEventDiff(
  db: Database,
  diff: EventDiff,
  makeId: () => string,
  now: number,
): Promise<void> {
  if (diff.insert.length + diff.update.length + diff.remove.length === 0) return;
  await db.withTransactionAsync(async () => {
    for (const event of diff.remove) {
      await db.runAsync('DELETE FROM point_events WHERE date = ? AND source = ? AND ref = ?', [
        event.date,
        event.source,
        event.ref,
      ]);
    }
    for (const event of [...diff.insert, ...diff.update]) {
      await db.runAsync(
        `INSERT INTO point_events (id, date, source, ref, delta, created_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (date, source, ref) DO UPDATE SET delta = excluded.delta`,
        [makeId(), event.date, event.source, event.ref, event.delta, now],
      );
    }
  });
}

// These live beside the settings, like the running timers. readSettings ignores them.
const FROM_KEY = 'aura_from';
const RANK_SEEN_KEY = 'aura_rank_seen';

const SAVE =
  'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value';

export type AuraFrom = Partial<Record<FeatureId, DateString>>;

export async function readAuraFrom(db: Database): Promise<AuraFrom> {
  const row = await db.getFirstAsync<{ value: string | null }>(
    'SELECT value FROM settings WHERE key = ?',
    [FROM_KEY],
  );
  try {
    const parsed: unknown = JSON.parse(row?.value ?? '{}');
    if (typeof parsed !== 'object' || parsed === null) return {};
    const result: AuraFrom = {};
    for (const feature of ['routine', 'workout', 'streak'] as const) {
      const value = (parsed as Record<string, unknown>)[feature];
      if (typeof value === 'string') result[feature] = value;
    }
    return result;
  } catch {
    return {};
  }
}

/** Remembers the day a feature was switched on, so earlier days never cost points. */
export async function writeAuraFrom(
  db: Database,
  feature: FeatureId,
  date: DateString,
): Promise<void> {
  const current = await readAuraFrom(db);
  await db.runAsync(SAVE, [FROM_KEY, JSON.stringify({ ...current, [feature]: date })]);
}

/** The rank last shown to the user, so a rank up is announced once. */
export async function readRankSeen(db: Database): Promise<number> {
  const row = await db.getFirstAsync<{ value: string | null }>(
    'SELECT value FROM settings WHERE key = ?',
    [RANK_SEEN_KEY],
  );
  const value = Number(row?.value);
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

export async function writeRankSeen(db: Database, rank: number): Promise<void> {
  await db.runAsync(SAVE, [RANK_SEEN_KEY, String(rank)]);
}
