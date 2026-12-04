import type { DateString } from '@/domain/dates';
import type { OccurrenceState, Priority, RepeatType, Task, TaskOccurrence } from '@/domain/types';

import type { Database } from '../types';

type TaskRow = {
  id: string;
  title: string;
  note: string | null;
  time: string;
  repeat_type: RepeatType;
  weekdays_mask: number;
  one_time_date: string | null;
  start_date: string;
  end_date: string | null;
  reminder: number;
  priority: Priority;
  created_at: number;
  updated_at: number;
};

const toTask = (row: TaskRow): Task => ({
  id: row.id,
  title: row.title,
  note: row.note,
  time: row.time,
  repeatType: row.repeat_type,
  weekdaysMask: row.weekdays_mask,
  oneTimeDate: row.one_time_date,
  startDate: row.start_date,
  endDate: row.end_date,
  reminder: row.reminder === 1,
  priority: row.priority,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export async function listTasks(db: Database): Promise<Task[]> {
  const rows = await db.getAllAsync<TaskRow>('SELECT * FROM tasks ORDER BY created_at, id', []);
  return rows.map(toTask);
}

export async function listOccurrences(
  db: Database,
  from: DateString,
  to: DateString,
): Promise<TaskOccurrence[]> {
  const rows = await db.getAllAsync<{
    task_id: string;
    date: string;
    state: OccurrenceState;
    completed_at: number | null;
  }>('SELECT * FROM task_occurrences WHERE date BETWEEN ? AND ? ORDER BY date', [from, to]);
  return rows.map((row) => ({
    taskId: row.task_id,
    date: row.date,
    state: row.state,
    completedAt: row.completed_at,
  }));
}
