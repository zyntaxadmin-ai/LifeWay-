import type { DateString } from '@/domain/dates';
import type { WorkoutLog, WorkoutType } from '@/domain/types';

import type { Database } from '../types';

type Row = {
  date: string;
  status: 'done' | 'rest';
  type: WorkoutType | null;
  duration_min: number | null;
  note: string | null;
  created_at: number;
};

const toLog = (row: Row): WorkoutLog => ({
  date: row.date,
  status: row.status,
  type: row.type,
  durationMin: row.duration_min,
  note: row.note,
  createdAt: row.created_at,
});

export async function listWorkoutLogs(db: Database): Promise<WorkoutLog[]> {
  const rows = await db.getAllAsync<Row>('SELECT * FROM workout_logs ORDER BY date DESC', []);
  return rows.map(toLog);
}

export async function findWorkoutLog(db: Database, date: DateString): Promise<WorkoutLog | null> {
  const row = await db.getFirstAsync<Row>('SELECT * FROM workout_logs WHERE date = ?', [date]);
  return row ? toLog(row) : null;
}

/** One entry per date: saving replaces what the day had. */
export async function saveWorkoutLog(db: Database, log: WorkoutLog): Promise<void> {
  await db.runAsync(
    `INSERT INTO workout_logs (date, status, type, duration_min, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (date) DO UPDATE SET
       status = excluded.status,
       type = excluded.type,
       duration_min = excluded.duration_min,
       note = excluded.note,
       created_at = excluded.created_at`,
    [log.date, log.status, log.type, log.durationMin, log.note, log.createdAt],
  );
}

export async function deleteWorkoutLog(db: Database, date: DateString): Promise<void> {
  await db.runAsync('DELETE FROM workout_logs WHERE date = ?', [date]);
}
