/**
 * @jest-environment node
 */
import { cleanLog, slipLog } from '@/domain/cleanStreak';
import { startUrge } from '@/domain/urge';

import { runMigrations } from '../migrations';
import * as quit from '../repositories/quitRepository';
import * as replacement from '../repositories/replacementRepository';
import { createTestDatabase } from '../testing/nodeDatabase';

async function open() {
  const db = createTestDatabase();
  await runMigrations(db);
  return db;
}

describe('streak storage', () => {
  it('keeps the first start date and one entry per day', async () => {
    const db = await open();
    await quit.startTracking(db, '2026-12-01');
    await quit.startTracking(db, '2026-12-05');
    expect((await quit.findQuitHabit(db))?.trackingStartDate).toBe('2026-12-01');
    await quit.saveQuitLog(db, cleanLog(undefined, '2026-12-02', 1));
    const slip = slipLog(undefined, '2026-12-02', 2, {
      timeOfDay: 'late_night',
      mood: 'Tired',
      trigger: 'Phone',
      place: 'Bedroom',
    });
    await quit.saveQuitLog(db, slip);
    expect(await quit.listQuitLogs(db)).toEqual([slip]);
    await quit.deleteQuitLog(db, slip.date);
    expect(await quit.findQuitLog(db, slip.date)).toBeNull();
  });

  it('stores and clears the urge session', async () => {
    const db = await open();
    await quit.writeActiveUrge(db, startUrge(5));
    expect(await quit.readActiveUrge(db)).toEqual(startUrge(5));
    await quit.writeActiveUrge(db, null);
    expect(await quit.readActiveUrge(db)).toBeNull();
  });

  it('edits the replacement list', async () => {
    const db = await open();
    await replacement.addReplacementAction(db, 'new', 'Read');
    const ids = (await replacement.listReplacementActions(db)).map((action) => action.id);
    expect(ids.at(-1)).toBe('new');
    await replacement.reorderReplacementActions(db, ['new', ...ids.slice(0, -1)]);
    await replacement.renameReplacementAction(db, 'new', 'Read a page');
    expect((await replacement.listReplacementActions(db))[0]?.text).toBe('Read a page');
    await replacement.deleteReplacementAction(db, 'new');
    expect(await replacement.listReplacementActions(db)).toHaveLength(4);
  });
});
