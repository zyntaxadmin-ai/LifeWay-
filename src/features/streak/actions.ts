import {
  deleteQuitLog,
  findQuitHabit,
  findQuitLog,
  saveQuitLog,
  startTracking,
} from '@/db/repositories/quitRepository';
import { cleanLog, slipLog, type SlipDetails } from '@/domain/cleanStreak';
import type { DateString } from '@/domain/dates';
import { mutate } from '@/store/mutate';

export const beginTracking = (date: DateString) =>
  mutate(async (db) => {
    // Checked inside the queue, so two readers cannot race.
    if (!(await findQuitHabit(db))) await startTracking(db, date);
  });

export const markClean = (date: DateString) =>
  mutate(async (db) => {
    const existing = (await findQuitLog(db, date)) ?? undefined;
    await saveQuitLog(db, cleanLog(existing, date, Date.now()));
  });

export const markSlip = (date: DateString, details?: SlipDetails) =>
  mutate(async (db) => {
    const existing = (await findQuitLog(db, date)) ?? undefined;
    await saveQuitLog(db, slipLog(existing, date, Date.now(), details));
  });

export const clearDay = (date: DateString) => mutate((db) => deleteQuitLog(db, date));
