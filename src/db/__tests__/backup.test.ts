/**
 * @jest-environment node
 */
import { parseBackup, summarize } from '@/domain/backup';

import { readBackup, replaceAllData, wipeDatabase } from '../repositories/backupRepository';
import { listReplacementActions } from '../repositories/replacementRepository';
import { readSettings, writeSetting } from '../repositories/settingsRepository';
import { insertTask, listOccurrences, listTasks, setOccurrence } from '../repositories/tasksRepository';
import { listTemplates } from '../repositories/templatesRepository';
import { listWorkoutLogs, saveWorkoutLog } from '../repositories/workoutRepository';
import { listQuitLogs, saveQuitLog, startTracking } from '../repositories/quitRepository';
import { runMigrations, SCHEMA_VERSION } from '../migrations';
import { createTestDatabase } from '../testing/nodeDatabase';
import type { Task } from '@/domain/types';

const task: Task = {
  id: 't1',
  title: 'Read',
  note: null,
  time: '08:00',
  repeatType: 'daily',
  weekdaysMask: 0,
  oneTimeDate: null,
  startDate: '2026-12-01',
  endDate: null,
  reminder: true,
  priority: 'important',
  createdAt: 1,
  updatedAt: 2,
};

async function filled() {
  const db = createTestDatabase();
  await runMigrations(db);
  await insertTask(db, task);
  await setOccurrence(db, 't1', '2026-12-02', 'done', 5);
  await saveWorkoutLog(db, { date: '2026-12-02', status: 'done', type: 'gym', durationMin: 30, note: 'Legs', createdAt: 3 });
  await startTracking(db, '2026-12-01');
  await saveQuitLog(db, { date: '2026-12-02', status: 'slip', timeOfDay: 'evening', mood: null, trigger: 'Phone', place: null, note: null, createdAt: 4 });
  await writeSetting(db, 'theme', 'dark');
  await writeSetting(db, 'lock_enabled', true);
  await writeSetting(db, 'onboarded', true);
  return db;
}

const exported = async (db: Awaited<ReturnType<typeof filled>>) =>
  JSON.stringify(await readBackup(db, SCHEMA_VERSION, '1.0.0', 99));

describe('backup export', () => {
  it('holds every table and the version fields', async () => {
    const db = await filled();
    const file = await readBackup(db, SCHEMA_VERSION, '1.0.0', 99);
    expect(file).toMatchObject({ version: 1, schemaVersion: SCHEMA_VERSION, appVersion: '1.0.0', exportedAt: 99 });
    for (const name of ['tasks', 'task_occurrences', 'templates', 'template_items', 'day_reviews', 'focus_sessions', 'workout_logs', 'quit_habit', 'quit_logs', 'replacement_actions', 'point_events']) {
      expect(Array.isArray(file[name])).toBe(true);
    }
    expect(file.tasks).toHaveLength(1);
    expect(file.templates).toHaveLength(3);
  });

  it('leaves out the lock settings and other settings of this phone', async () => {
    const db = await filled();
    const keys = (await readBackup(db, SCHEMA_VERSION, '1.0.0', 99)).settings.map((row) => row.key);
    expect(keys).toContain('theme');
    for (const local of ['lock_enabled', 'biometric_enabled', 'streak_lock_enabled', 'hide_in_recents', 'onboarded', 'last_backup_at']) {
      expect(keys).not.toContain(local);
    }
    expect(await exported(db)).not.toMatch(/pin/i);
  });
});

describe('backup import', () => {
  it('restores everything into an empty database', async () => {
    const source = await filled();
    const parsed = parseBackup(await exported(source), SCHEMA_VERSION);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const target = createTestDatabase();
    await runMigrations(target);
    await replaceAllData(target, parsed.backup);

    expect(await listTasks(target)).toEqual([task]);
    expect(await listOccurrences(target, '2026-12-01', '2026-12-31')).toHaveLength(1);
    expect((await listWorkoutLogs(target))[0]).toMatchObject({ type: 'gym', durationMin: 30 });
    expect((await listQuitLogs(target))[0]).toMatchObject({ status: 'slip', trigger: 'Phone' });
    expect((await readSettings(target)).theme).toBe('dark');
  });

  it('replaces current data and keeps this phone\'s own settings', async () => {
    const source = await filled();
    const parsed = parseBackup(await exported(source), SCHEMA_VERSION);
    if (!parsed.ok) throw new Error('expected a valid file');

    const target = createTestDatabase();
    await runMigrations(target);
    await insertTask(target, { ...task, id: 'other', title: 'Other' });
    await writeSetting(target, 'streak_lock_enabled', true);
    await writeSetting(target, 'theme', 'light');
    await replaceAllData(target, parsed.backup);

    expect((await listTasks(target)).map((entry) => entry.id)).toEqual(['t1']);
    const settings = await readSettings(target);
    expect(settings.theme).toBe('dark');
    expect(settings.streak_lock_enabled).toBe(true);
  });

  it('leaves current data untouched when the import fails part way', async () => {
    const source = await filled();
    const parsed = parseBackup(await exported(source), SCHEMA_VERSION);
    if (!parsed.ok) throw new Error('expected a valid file');
    // The structure is fine, but a row points at a task that is not in the file.
    parsed.backup.tables.task_occurrences!.push({ task_id: 'missing', date: '2026-12-03', state: 'done', completed_at: 1 });

    const target = createTestDatabase();
    await runMigrations(target);
    await insertTask(target, { ...task, id: 'keep', title: 'Keep' });
    await expect(replaceAllData(target, parsed.backup)).rejects.toThrow();
    expect((await listTasks(target)).map((entry) => entry.id)).toEqual(['keep']);
    expect(await listTemplates(target)).toHaveLength(3);
  });

  it('refuses a file from a newer schema', async () => {
    const source = await filled();
    const file = JSON.parse(await exported(source));
    file.schemaVersion = SCHEMA_VERSION + 1;
    const result = parseBackup(JSON.stringify(file), SCHEMA_VERSION);
    expect(result).toEqual({ ok: false, message: expect.stringContaining('newer version') });
  });

  it('accepts an older file that has no Aura table', async () => {
    const source = await filled();
    const file = JSON.parse(await exported(source));
    delete file.point_events;
    file.schemaVersion = 1;
    const result = parseBackup(JSON.stringify(file), SCHEMA_VERSION);
    expect(result.ok && result.backup.tables.point_events).toEqual([]);
  });

  it('rejects damaged files', async () => {
    const source = await filled();
    const good = JSON.parse(await exported(source));
    const cases: unknown[] = [
      'not json at all',
      {},
      { ...good, version: 2 },
      { ...good, tasks: 'nope' },
      { ...good, tasks: [{ id: 't1' }] },
      { ...good, workout_logs: [{ date: 5, status: 'done', created_at: 1 }] },
      { ...good, settings: [{ key: 3, value: 'x' }] },
      { ...good, exportedAt: 'yesterday' },
    ];
    for (const value of cases) {
      const text = typeof value === 'string' ? value : JSON.stringify(value);
      expect(parseBackup(text, SCHEMA_VERSION).ok).toBe(false);
    }
  });

  it('summarizes what the file holds', async () => {
    const source = await filled();
    const parsed = parseBackup(await exported(source), SCHEMA_VERSION);
    if (!parsed.ok) throw new Error('expected a valid file');
    expect(summarize(parsed.backup)).toEqual([
      '1 task',
      '3 templates',
      '1 workout entry',
      '1 Streak entry',
    ]);
  });
});

describe('reset', () => {
  it('empties the data and puts the starting content back', async () => {
    const db = await filled();
    await wipeDatabase(db);
    expect(await listTasks(db)).toEqual([]);
    expect(await listWorkoutLogs(db)).toEqual([]);
    expect(await listQuitLogs(db)).toEqual([]);
    expect(await listTemplates(db)).toHaveLength(3);
    expect(await listReplacementActions(db)).toHaveLength(4);
    expect((await readSettings(db)).onboarded).toBe(false);
    expect((await readSettings(db)).lock_enabled).toBe(false);
  });
});
