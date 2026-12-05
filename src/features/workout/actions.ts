import {
  deleteWorkoutLog,
  findWorkoutLog,
  saveWorkoutLog,
} from '@/db/repositories/workoutRepository';
import type { DateString } from '@/domain/dates';
import type { WorkoutLog } from '@/domain/types';
import { logFor, withDetails, type WorkoutDetails } from '@/domain/workoutStreak';
import { mutate } from '@/store/mutate';

export const setWorkoutStatus = (date: DateString, status: WorkoutLog['status']) =>
  mutate(async (db) => {
    const existing = (await findWorkoutLog(db, date)) ?? undefined;
    await saveWorkoutLog(db, logFor(existing, date, status, Date.now()));
  });

export const saveWorkoutDetails = (date: DateString, details: WorkoutDetails) =>
  mutate(async (db) => {
    const existing = (await findWorkoutLog(db, date)) ?? undefined;
    await saveWorkoutLog(db, withDetails(logFor(existing, date, 'done', Date.now()), details));
  });

export const clearWorkout = (date: DateString) => mutate((db) => deleteWorkoutLog(db, date));
