import type { DateString } from '@/domain/dates';
import { parseTimer, type FocusTimer } from '@/domain/focusTimer';
import type { FocusSession } from '@/domain/types';

import type { Database } from '../types';

export async function listFocusSessions(db: Database, date: DateString): Promise<FocusSession[]> {
  const rows = await db.getAllAsync<{
    id: string;
    task_id: string | null;
    date: string;
    planned_seconds: number;
    actual_seconds: number;
    completed: number;
    started_at: number;
  }>('SELECT * FROM focus_sessions WHERE date = ? ORDER BY started_at', [date]);
  return rows.map((row) => ({
    id: row.id,
    taskId: row.task_id,
    date: row.date,
    plannedSeconds: row.planned_seconds,
    actualSeconds: row.actual_seconds,
    completed: row.completed === 1,
    startedAt: row.started_at,
  }));
}

/**
 * Saves a session once. The task link is left empty if the task has since been
 * deleted.
 */
export async function insertFocusSession(db: Database, session: FocusSession): Promise<void> {
  await db.runAsync(
    `INSERT OR IGNORE INTO focus_sessions
       (id, task_id, date, planned_seconds, actual_seconds, completed, started_at)
     VALUES (?, (SELECT id FROM tasks WHERE id = ?), ?, ?, ?, ?, ?)`,
    [
      session.id,
      session.taskId,
      session.date,
      session.plannedSeconds,
      session.actualSeconds,
      session.completed ? 1 : 0,
      session.startedAt,
    ],
  );
}

// The running timer is kept beside the settings. It is not a user setting, so
// readSettings ignores the key.
const ACTIVE_TIMER_KEY = 'active_focus';

export async function readActiveTimer(db: Database): Promise<FocusTimer | null> {
  const row = await db.getFirstAsync<{ value: string | null }>(
    'SELECT value FROM settings WHERE key = ?',
    [ACTIVE_TIMER_KEY],
  );
  return parseTimer(row?.value ?? null);
}

export async function writeActiveTimer(db: Database, timer: FocusTimer | null): Promise<void> {
  if (timer === null) {
    await db.runAsync('DELETE FROM settings WHERE key = ?', [ACTIVE_TIMER_KEY]);
    return;
  }
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    [ACTIVE_TIMER_KEY, JSON.stringify(timer)],
  );
}
