/**
 * @jest-environment node
 */
import type { WorkoutLog } from '@/domain/types';

import { runMigrations } from '../migrations';
import { deleteWorkoutLog, findWorkoutLog, listWorkoutLogs, saveWorkoutLog } from '../repositories/workoutRepository';
import { createTestDatabase } from '../testing/nodeDatabase';

describe('workout storage', () => {
  it('keeps one entry per date and can clear it', async () => {
    const db = createTestDatabase();
    await runMigrations(db);
    const log: WorkoutLog = { date: '2026-12-05', status: 'rest', type: null, durationMin: null, note: null, createdAt: 1 };
    await saveWorkoutLog(db, log);
    const replaced: WorkoutLog = { ...log, status: 'done', type: 'run', durationMin: 30, note: 'Park', createdAt: 2 };
    await saveWorkoutLog(db, replaced);
    expect(await listWorkoutLogs(db)).toEqual([replaced]);
    expect(await findWorkoutLog(db, log.date)).toEqual(replaced);
    await deleteWorkoutLog(db, log.date);
    expect(await findWorkoutLog(db, log.date)).toBeNull();
  });
});
