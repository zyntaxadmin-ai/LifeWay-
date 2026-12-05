import { useEffect, useState } from 'react';

import { getDatabase } from '@/db/client';
import { listWorkoutLogs } from '@/db/repositories/workoutRepository';
import type { WorkoutLog } from '@/domain/types';
import { useUiStore } from '@/store/uiStore';

/** Every workout entry, read again after every change. null until first read. */
export function useWorkoutLogs(): WorkoutLog[] | null {
  const version = useUiStore((state) => state.dataVersion);
  const [logs, setLogs] = useState<WorkoutLog[] | null>(null);

  useEffect(() => {
    let current = true;
    getDatabase()
      .then(listWorkoutLogs)
      .then((read) => {
        if (current) setLogs(read);
      })
      .catch(() => {
        if (current) useUiStore.getState().showNotice('Your workouts could not be read.');
      });
    return () => {
      current = false;
    };
  }, [version]);

  return logs;
}
