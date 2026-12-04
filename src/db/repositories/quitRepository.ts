import type { QuitHabit, QuitLog, TimeOfDay } from '@/domain/types';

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
