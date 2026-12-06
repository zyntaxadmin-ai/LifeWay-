import type { DateString } from '@/domain/dates';
import type { QuitHabit, QuitLog, TimeOfDay } from '@/domain/types';
import { parseUrge, type UrgeSession } from '@/domain/urge';

import type { Database } from '../types';

export async function findQuitHabit(db: Database): Promise<QuitHabit | null> {
  const row = await db.getFirstAsync<{
    name: string | null;
    display_name: string | null;
    name_hidden: number;
    tracking_start_date: string;
  }>('SELECT * FROM quit_habit WHERE id = 1', []);
  return row
    ? {
        name: row.name,
        displayName: row.display_name,
        nameHidden: row.name_hidden === 1,
        trackingStartDate: row.tracking_start_date,
      }
    : null;
}

export async function listQuitLogs(db: Database): Promise<QuitLog[]> {
  const rows = await db.getAllAsync<{
    date: string;
    status: 'clean' | 'slip';
    time_of_day: TimeOfDay | null;
    mood: string | null;
    trigger: string | null;
    place: string | null;
    note: string | null;
    created_at: number;
  }>('SELECT * FROM quit_logs ORDER BY date', []);
  return rows.map((row) => ({
    date: row.date,
    status: row.status,
    timeOfDay: row.time_of_day,
    mood: row.mood,
    trigger: row.trigger,
    place: row.place,
    note: row.note,
    createdAt: row.created_at,
  }));
}

/** Starts tracking on the given day, unless it has already started. */
export async function startTracking(db: Database, date: DateString): Promise<void> {
  await db.runAsync(
    'INSERT OR IGNORE INTO quit_habit (id, name_hidden, tracking_start_date) VALUES (1, 0, ?)',
    [date],
  );
}

export async function findQuitLog(db: Database, date: DateString): Promise<QuitLog | null> {
  return (await listQuitLogs(db)).find((log) => log.date === date) ?? null;
}

/** One entry per date: saving replaces what the day had. */
export async function saveQuitLog(db: Database, log: QuitLog): Promise<void> {
  await db.runAsync(
    `INSERT INTO quit_logs (date, status, time_of_day, mood, "trigger", place, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (date) DO UPDATE SET
       status = excluded.status,
       time_of_day = excluded.time_of_day,
       mood = excluded.mood,
       "trigger" = excluded."trigger",
       place = excluded.place,
       note = excluded.note,
       created_at = excluded.created_at`,
    [
      log.date,
      log.status,
      log.timeOfDay,
      log.mood,
      log.trigger,
      log.place,
      log.note,
      log.createdAt,
    ],
  );
}

export async function deleteQuitLog(db: Database, date: DateString): Promise<void> {
  await db.runAsync('DELETE FROM quit_logs WHERE date = ?', [date]);
}

// The running urge session is kept beside the settings, like the focus timer.
const ACTIVE_URGE_KEY = 'active_urge';

export async function readActiveUrge(db: Database): Promise<UrgeSession | null> {
  const row = await db.getFirstAsync<{ value: string | null }>(
    'SELECT value FROM settings WHERE key = ?',
    [ACTIVE_URGE_KEY],
  );
  return parseUrge(row?.value ?? null);
}

export async function writeActiveUrge(db: Database, session: UrgeSession | null): Promise<void> {
  if (session === null) {
    await db.runAsync('DELETE FROM settings WHERE key = ?', [ACTIVE_URGE_KEY]);
    return;
  }
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    [ACTIVE_URGE_KEY, JSON.stringify(session)],
  );
}

/** Saves the habit name and whether it is shown. Tracking starts today if it has not yet. */
export async function saveHabitName(
  db: Database,
  name: string | null,
  nameHidden: boolean,
  today: DateString,
): Promise<void> {
  await db.withTransactionAsync(async () => {
    await startTracking(db, today);
    await db.runAsync('UPDATE quit_habit SET name = ?, display_name = NULL, name_hidden = ? WHERE id = 1', [
      name,
      nameHidden ? 1 : 0,
    ]);
  });
}
