import type { WorkoutLog } from '@/domain/types';
import { WORKOUT_TYPES } from '@/domain/workoutStreak';

export function typeLabel(log: WorkoutLog): string {
  if (log.status === 'rest') return 'Rest day';
  return WORKOUT_TYPES.find((type) => type.value === log.type)?.label ?? 'Workout';
}

/** 'Run, 30 min', 'Workout' or 'Rest day'. */
export function summary(log: WorkoutLog): string {
  return log.durationMin ? `${typeLabel(log)}, ${log.durationMin} min` : typeLabel(log);
}
