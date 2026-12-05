import { addDaysTo, type DateString } from '@/domain/dates';
import { copyForDate } from '@/domain/taskDraft';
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

const COLUMNS = `id, title, note, time, repeat_type, weekdays_mask, one_time_date, start_date,
  end_date, reminder, priority, created_at, updated_at`;

const values = (task: Task) => [
  task.id,
  task.title,
  task.note,
  task.time,
  task.repeatType,
  task.weekdaysMask,
  task.oneTimeDate,
  task.startDate,
  task.endDate,
  task.reminder ? 1 : 0,
  task.priority,
  task.createdAt,
  task.updatedAt,
];

export async function insertTask(db: Database, task: Task): Promise<void> {
  await db.runAsync(
    `INSERT INTO tasks (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    values(task),
  );
}

export async function updateTask(db: Database, task: Task): Promise<void> {
  const [id, ...rest] = values(task);
  await db.runAsync(
    `UPDATE tasks SET title = ?, note = ?, time = ?, repeat_type = ?, weekdays_mask = ?,
       one_time_date = ?, start_date = ?, end_date = ?, reminder = ?, priority = ?,
       created_at = ?, updated_at = ? WHERE id = ?`,
    [...rest, id!],
  );
}

/** Removes a task and, through the foreign key, its occurrences. */
export async function deleteTask(db: Database, id: string): Promise<void> {
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
}

/**
 * Deletes a one-time task. If it was a recurring task before and has other
 * completions, only this date is dismissed so that history stays.
 */
export async function removeOnceTask(db: Database, id: string, date: DateString): Promise<void> {
  const history = await db.getFirstAsync(
    "SELECT 1 AS found FROM task_occurrences WHERE task_id = ? AND state = 'done' AND date <> ?",
    [id, date],
  );
  if (history) await setOccurrence(db, id, date, 'dismissed', 0);
  else await deleteTask(db, id);
}

export async function setOccurrence(
  db: Database,
  taskId: string,
  date: DateString,
  state: OccurrenceState,
  now: number,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO task_occurrences (task_id, date, state, completed_at) VALUES (?, ?, ?, ?)
     ON CONFLICT (task_id, date) DO UPDATE SET state = excluded.state,
       completed_at = excluded.completed_at`,
    [taskId, date, state, state === 'done' ? now : null],
  );
}

export async function clearOccurrence(db: Database, taskId: string, date: DateString): Promise<void> {
  await db.runAsync('DELETE FROM task_occurrences WHERE task_id = ? AND date = ?', [taskId, date]);
}

/** Marks a task done on a date, if the task still exists. */
export async function markTaskDone(
  db: Database,
  taskId: string,
  date: DateString,
  now: number,
): Promise<void> {
  const found = await db.getFirstAsync('SELECT id FROM tasks WHERE id = ?', [taskId]);
  if (found) await setOccurrence(db, taskId, date, 'done', now);
}

/**
 * "This and all upcoming": the recurring task ends the day before `date`.
 * Completions before today are kept. A task with nothing left to remember is
 * removed altogether.
 */
export async function endTaskFrom(
  db: Database,
  task: Task,
  date: DateString,
  today: DateString,
  now: number,
): Promise<void> {
  const dayBefore = addDaysTo(date, -1);
  const endDate = task.endDate !== null && task.endDate < dayBefore ? task.endDate : dayBefore;
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM task_occurrences WHERE task_id = ? AND (date = ? OR date > ?)', [
      task.id,
      date,
      date > today ? date : today,
    ]);
    const history = await db.getFirstAsync(
      "SELECT 1 AS found FROM task_occurrences WHERE task_id = ? AND state = 'done'",
      [task.id],
    );
    if (!history && endDate < task.startDate) {
      await deleteTask(db, task.id);
    } else {
      await db.runAsync('UPDATE tasks SET end_date = ?, updated_at = ? WHERE id = ?', [
        endDate,
        now,
        task.id,
      ]);
    }
  });
}

/** "Move to today": a one-time copy for today, and the original is dismissed. */
export async function moveToToday(
  db: Database,
  task: Task,
  today: DateString,
  newTaskId: string,
  now: number,
): Promise<void> {
  const yesterday = addDaysTo(today, -1);
  await db.withTransactionAsync(async () => {
    const handled = await db.getFirstAsync(
      'SELECT 1 AS found FROM task_occurrences WHERE task_id = ? AND date = ?',
      [task.id, yesterday],
    );
    if (handled) return;
    await insertTask(db, copyForDate(task, today, newTaskId, now));
    await setOccurrence(db, task.id, yesterday, 'dismissed', now);
  });
}
