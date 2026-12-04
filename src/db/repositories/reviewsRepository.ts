import type { DateString } from '@/domain/dates';
import type { DayReview } from '@/domain/types';

import type { Database } from '../types';

export async function findReview(db: Database, date: DateString): Promise<DayReview | null> {
  const row = await db.getFirstAsync<{
    date: string;
    note_well: string;
    note_fix: string;
    tasks_done: number;
    tasks_total: number;
    created_at: number;
  }>('SELECT * FROM day_reviews WHERE date = ?', [date]);
  return row
    ? {
        date: row.date,
        noteWell: row.note_well,
        noteFix: row.note_fix,
        tasksDone: row.tasks_done,
        tasksTotal: row.tasks_total,
        createdAt: row.created_at,
      }
    : null;
}
