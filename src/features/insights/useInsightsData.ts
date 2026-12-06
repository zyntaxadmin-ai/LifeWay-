import { useEffect, useState } from 'react';

import { getDatabase } from '@/db/client';
import { findQuitHabit, listQuitLogs } from '@/db/repositories/quitRepository';
import { listOccurrences, listTasks } from '@/db/repositories/tasksRepository';
import { listWorkoutLogs } from '@/db/repositories/workoutRepository';
import { addDaysTo, type DateString } from '@/domain/dates';
import { COMPARE_DAYS, type InsightsData } from '@/domain/insights';
import { useUiStore } from '@/store/uiStore';

/** Everything Insights reads, for the comparison window ending today. null until loaded. */
export function useInsightsData(today: DateString): InsightsData | null {
  const version = useUiStore((state) => state.dataVersion);
  const [data, setData] = useState<InsightsData | null>(null);

  useEffect(() => {
    let current = true;
    const load = async () => {
      const db = await getDatabase();
      const [tasks, occurrences, workoutLogs, quitLogs, habit] = await Promise.all([
        listTasks(db),
        listOccurrences(db, addDaysTo(today, -COMPARE_DAYS), today),
        listWorkoutLogs(db),
        listQuitLogs(db),
        findQuitHabit(db),
      ]);
      if (current) {
        setData({ tasks, occurrences, workoutLogs, quitLogs, quitStart: habit?.trackingStartDate ?? null });
      }
    };
    load().catch(() => {
      if (current) useUiStore.getState().showNotice('Insights could not be read.');
    });
    return () => {
      current = false;
    };
  }, [today, version]);

  return data;
}
