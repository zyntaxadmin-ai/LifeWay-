import type { DateString } from '@/domain/dates';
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
