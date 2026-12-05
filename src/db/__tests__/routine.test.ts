/**
 * @jest-environment node
 */
import { carriedOver, itemsOn } from '@/domain/recurrence';
import type { Task } from '@/domain/types';

import { runMigrations } from '../migrations';
import { insertFocusSession, listFocusSessions, readActiveTimer, writeActiveTimer } from '../repositories/focusRepository';
import { findReview, saveReview } from '../repositories/reviewsRepository';
import { readLastRepeat, readSettings, writeLastRepeat } from '../repositories/settingsRepository';
import { endTaskFrom, insertTask, listOccurrences, listTasks, markTaskDone, moveToToday, setOccurrence, updateTask } from '../repositories/tasksRepository';
import { createTemplate, deleteTemplate, listTemplateItems, listTemplates } from '../repositories/templatesRepository';
import { createTestDatabase } from '../testing/nodeDatabase';
import { enqueueWrite } from '../write';

const task = (over: Partial<Task> = {}): Task => ({
  id: 'a', title: 'Read', note: null, time: '08:00', repeatType: 'daily', weekdaysMask: 0,
  oneTimeDate: null, startDate: '2026-12-01', endDate: null, reminder: true, priority: 'important',
  createdAt: 1, updatedAt: 1, ...over,
});

async function open() {
  const db = createTestDatabase();
  await runMigrations(db);
  return db;
}

describe('routine storage', () => {
  it('remembers the last repeat choice without changing the settings', async () => {
    const db = await open();
    const before = await readSettings(db);
    expect(await readLastRepeat(db)).toBeNull();
    await writeLastRepeat(db, { repeatType: 'weekdays', weekdaysMask: 3 });
    await writeLastRepeat(db, { repeatType: 'once', weekdaysMask: 3 });
    expect(await readLastRepeat(db)).toEqual({ repeatType: 'once', weekdaysMask: 3 });
    expect(await readSettings(db)).toEqual(before);
  });

  it('writes and reads a task unchanged', async () => {
    const db = await open();
    await insertTask(db, task());
    await updateTask(db, task({ title: 'Write', note: 'Two pages', updatedAt: 2 }));
    expect(await listTasks(db)).toEqual([task({ title: 'Write', note: 'Two pages', updatedAt: 2 })]);
  });

  it('ends a recurring task from today and keeps earlier completions', async () => {
    const db = await open();
    await insertTask(db, task());
    await setOccurrence(db, 'a', '2026-12-02', 'done', 1);
    await setOccurrence(db, 'a', '2026-12-04', 'done', 1);
    await endTaskFrom(db, task(), '2026-12-04', '2026-12-04', 9);
    const [stored] = await listTasks(db);
    expect(stored!.endDate).toBe('2026-12-03');
    expect((await listOccurrences(db, '2026-12-01', '2026-12-31')).map((r) => r.date)).toEqual(['2026-12-02']);
  });

  it('keeps later completions up to today when ending from a past day', async () => {
    const db = await open();
    await insertTask(db, task());
    for (const date of ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-08']) {
      await setOccurrence(db, 'a', date, 'done', 1);
    }
    await endTaskFrom(db, task(), '2026-12-02', '2026-12-04', 9);
    expect((await listOccurrences(db, '2026-12-01', '2026-12-31')).map((r) => r.date)).toEqual(['2026-12-03', '2026-12-04']);
    const rows = await listOccurrences(db, '2026-12-03', '2026-12-03');
    expect(itemsOn(await listTasks(db), rows, '2026-12-03')).toHaveLength(1);
  });

  it('removes a task that never happened before the deleted day', async () => {
    const db = await open();
    await insertTask(db, task({ startDate: '2026-12-04' }));
    await endTaskFrom(db, task({ startDate: '2026-12-04' }), '2026-12-04', '2026-12-04', 9);
    expect(await listTasks(db)).toEqual([]);
  });

  it('moves a carried task to today only once', async () => {
    const db = await open();
    const original = task({ repeatType: 'once', oneTimeDate: '2026-12-03', startDate: '2026-12-03' });
    await insertTask(db, original);
    await Promise.all([
      enqueueWrite(() => moveToToday(db, original, '2026-12-04', 'copy', 5)),
      enqueueWrite(() => moveToToday(db, original, '2026-12-04', 'copy2', 5)),
    ]);
    const tasks = await listTasks(db);
    expect(tasks.map((t) => t.id).sort()).toEqual(['a', 'copy']);
    const rows = await listOccurrences(db, '2026-12-03', '2026-12-04');
    expect(carriedOver(tasks, rows, '2026-12-04')).toEqual([]);
    expect(itemsOn(tasks, rows, '2026-12-04').map((i) => i.task.id)).toEqual(['copy']);
  });

  it('keeps one review per date', async () => {
    const db = await open();
    const review = { date: '2026-12-04', noteWell: 'a', noteFix: 'b', tasksDone: 1, tasksTotal: 2, createdAt: 1 };
    await saveReview(db, review);
    await saveReview(db, { ...review, noteWell: 'c', createdAt: 9 });
    expect(await findReview(db, '2026-12-04')).toEqual({ ...review, noteWell: 'c' });
  });

  it('saves a template and deleting it leaves tasks alone', async () => {
    const db = await open();
    await insertTask(db, task());
    let n = 0;
    await createTemplate(db, 'Mine', [{ title: 'Read', time: '08:00', note: null, priority: 'normal' }], () => `n${n++}`);
    const mine = (await listTemplates(db)).at(-1)!;
    expect(mine.name).toBe('Mine');
    expect(await listTemplateItems(db, mine.id)).toHaveLength(1);
    await deleteTemplate(db, mine.id);
    expect(await listTemplateItems(db, mine.id)).toEqual([]);
    expect(await listTasks(db)).toHaveLength(1);
  });

  it('saves a focus session once, even when its task is gone', async () => {
    const db = await open();
    const session = { id: 's', taskId: 'missing', date: '2026-12-04', plannedSeconds: 1500, actualSeconds: 1500, completed: true, startedAt: 1 };
    await insertFocusSession(db, session);
    await insertFocusSession(db, session);
    await markTaskDone(db, 'missing', '2026-12-04', 1);
    expect(await listFocusSessions(db, '2026-12-04')).toEqual([{ ...session, taskId: null }]);
  });

  it('stores the running timer beside the settings', async () => {
    const db = await open();
    const timer = { id: 's', taskId: null, title: 'Read', occurrenceDate: '2026-12-04', plannedSeconds: 60, startedAt: 1, endsAt: 61_000, pausedMs: 0, notificationId: null };
    await writeActiveTimer(db, timer);
    expect(await readActiveTimer(db)).toEqual(timer);
    expect((await readSettings(db)).focus_default_minutes).toBe(25);
    await writeActiveTimer(db, null);
    expect(await readActiveTimer(db)).toBeNull();
  });
});
