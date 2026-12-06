/**
 * @jest-environment node
 */
import { listPointEvents, readAuraFrom, writeAuraFrom } from '../repositories/auraRepository';
import { saveQuitLog } from '../repositories/quitRepository';
import { writeSetting } from '../repositories/settingsRepository';
import { insertTask, setOccurrence } from '../repositories/tasksRepository';
import { saveWorkoutLog } from '../repositories/workoutRepository';
import { runMigrations } from '../migrations';
import { settleAura } from '../settle';
import { createTestDatabase } from '../testing/nodeDatabase';
import type { Task } from '@/domain/types';

const TODAY = '2026-12-04';
const CREATED = new Date(2026, 10, 1, 12).getTime();

let counter = 0;
const makeId = () => `id-${(counter += 1)}`;

const task = (id: string, startDate: string): Task => ({
  id,
  title: id,
  note: null,
  time: '08:00',
  repeatType: 'daily',
  weekdaysMask: 0,
  oneTimeDate: null,
  startDate,
  endDate: null,
  reminder: false,
  priority: 'normal',
  createdAt: CREATED,
  updatedAt: CREATED,
});

async function setup() {
  const db = createTestDatabase();
  await runMigrations(db);
  return db;
}

describe('aura settlement', () => {
  it('creates the ledger table with a unique key', async () => {
    const db = await setup();
    await db.runAsync(
      "INSERT INTO point_events (id, date, source, ref, delta, created_at) VALUES ('a', '2026-12-01', 'task', 'x', 10, 1)",
      [],
    );
    await expect(
      db.runAsync(
        "INSERT INTO point_events (id, date, source, ref, delta, created_at) VALUES ('b', '2026-12-01', 'task', 'x', 10, 1)",
        [],
      ),
    ).rejects.toThrow();
  });

  it('settles the same data twice without double counting', async () => {
    const db = await setup();
    await insertTask(db, task('a', '2026-12-02'));
    await setOccurrence(db, 'a', '2026-12-02', 'done', 1);
    await saveWorkoutLog(db, { date: '2026-12-02', status: 'done', type: null, durationMin: null, note: null, createdAt: 1 });

    const first = await settleAura(db, TODAY, makeId);
    const rows = await listPointEvents(db);
    const second = await settleAura(db, TODAY, makeId);

    expect(await listPointEvents(db)).toEqual(rows);
    expect(first.state.total).toBe(second.state.total);
    // 2 Dec: task +10 and workout +20. 3 Dec: task -5 and workout -10.
    expect(first.state.total).toBe(30 - 15);
  });

  it('reverses points when a tick is removed and again when it returns', async () => {
    const db = await setup();
    await insertTask(db, task('a', '2026-12-03'));
    await setOccurrence(db, 'a', '2026-12-03', 'done', 1);
    expect((await settleAura(db, TODAY, makeId)).state.total).toBe(10);

    await db.runAsync("DELETE FROM task_occurrences WHERE task_id = 'a'", []);
    expect((await settleAura(db, TODAY, makeId)).state.total).toBe(0);
    expect((await listPointEvents(db)).map((event) => event.delta)).toEqual([-5]);

    await setOccurrence(db, 'a', '2026-12-03', 'done', 1);
    expect((await settleAura(db, TODAY, makeId)).state.total).toBe(10);
  });

  it('catches up on missed days oldest first in one pass', async () => {
    const db = await setup();
    await insertTask(db, task('a', '2026-12-01'));
    const result = await settleAura(db, '2026-12-04', makeId);
    // Three closed days, one missed task each. The total is floored at zero.
    expect(await listPointEvents(db)).toHaveLength(3);
    expect(result.state.total).toBe(0);
  });

  it('announces a rank up once', async () => {
    const db = await setup();
    for (const [index, date] of ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'].entries()) {
      await saveWorkoutLog(db, { date, status: 'done', type: null, durationMin: null, note: null, createdAt: index });
      await saveQuitLog(db, { date, status: 'clean', timeOfDay: null, mood: null, trigger: null, place: null, note: null, createdAt: index });
    }
    const first = await settleAura(db, TODAY, makeId);
    // 14 days at 35 is 490, which is past the 300 threshold.
    expect(first.state.total).toBe(490);
    expect(first.state.rank).toBe(1);
    expect(first.rankedUp).toBe(true);
    expect((await settleAura(db, TODAY, makeId)).rankedUp).toBe(false);
  });

  it('can mark the rank as seen without announcing it', async () => {
    const db = await setup();
    await saveQuitLog(db, { date: '2026-12-01', status: 'clean', timeOfDay: null, mood: null, trigger: null, place: null, note: null, createdAt: 1 });
    const silent = await settleAura(db, TODAY, makeId, false);
    expect(silent.rankedUp).toBe(false);
  });

  it('does not charge for a feature while it is off, nor before it was switched on', async () => {
    const db = await setup();
    await insertTask(db, task('a', '2026-12-01'));
    await writeSetting(db, 'features_enabled', ['workout', 'streak']);
    expect(await settleAura(db, TODAY, makeId)).toMatchObject({ state: { total: 0 } });
    expect(await listPointEvents(db)).toEqual([]);

    await writeSetting(db, 'features_enabled', ['routine', 'workout', 'streak']);
    await writeAuraFrom(db, 'routine', '2026-12-03');
    await settleAura(db, TODAY, makeId);
    expect((await listPointEvents(db)).map((event) => event.date)).toEqual(['2026-12-03']);
    expect(await readAuraFrom(db)).toEqual({ routine: '2026-12-03' });
  });
});
