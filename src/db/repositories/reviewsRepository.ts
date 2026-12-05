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

/** One review per date. Saving again replaces the text and keeps the first creation time. */
export async function saveReview(db: Database, review: DayReview): Promise<void> {
  await db.runAsync(
    `INSERT INTO day_reviews (date, note_well, note_fix, tasks_done, tasks_total, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (date) DO UPDATE SET note_well = excluded.note_well,
       note_fix = excluded.note_fix, tasks_done = excluded.tasks_done,
       tasks_total = excluded.tasks_total`,
    [
      review.date,
      review.noteWell,
      review.noteFix,
      review.tasksDone,
      review.tasksTotal,
      review.createdAt,
    ],
  );
}
