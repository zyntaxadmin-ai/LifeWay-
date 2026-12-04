import type { WorkoutLog, WorkoutType } from '@/domain/types';

import type { Database } from '../types';

export async function listWorkoutLogs(db: Database): Promise<WorkoutLog[]> {
  const rows = await db.getAllAsync<{
    date: string;
    status: 'done' | 'rest';
    type: WorkoutType | null;
    duration_min: number | null;
    note: string | null;
    created_at: number;
  }>('SELECT * FROM workout_logs ORDER BY date DESC', []);
  return rows.map((row) => ({
    date: row.date,
    status: row.status,
    type: row.type,
    durationMin: row.duration_min,
    note: row.note,
    createdAt: row.created_at,
  }));
}
