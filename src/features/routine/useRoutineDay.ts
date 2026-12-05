import { useEffect, useState } from 'react';

import { getDatabase } from '@/db/client';
import { readActiveTimer } from '@/db/repositories/focusRepository';
import { readLastRepeat } from '@/db/repositories/settingsRepository';
import { listOccurrences, listTasks } from '@/db/repositories/tasksRepository';
import { addDaysTo, type DateString } from '@/domain/dates';
import type { FocusTimer } from '@/domain/focusTimer';
import type { RepeatChoice } from '@/domain/taskDraft';
import type { Task, TaskOccurrence } from '@/domain/types';
import { useUiStore } from '@/store/uiStore';

export type RoutineDay = {
  date: DateString;
  tasks: Task[];
  occurrences: TaskOccurrence[];
  timer: FocusTimer | null;
  lastRepeat: RepeatChoice | null;
};

/** What the Routine tab shows for a date, read again after every change. */
export function useRoutineDay(date: DateString, today: DateString): RoutineDay | null {
  const version = useUiStore((state) => state.dataVersion);
  const [day, setDay] = useState<RoutineDay | null>(null);

  useEffect(() => {
    let current = true;
    const load = async () => {
      const db = await getDatabase();
      const yesterday = addDaysTo(today, -1);
      const [tasks, selected, previous, timer, lastRepeat] = await Promise.all([
        listTasks(db),
        listOccurrences(db, date, date),
        date === yesterday ? [] : listOccurrences(db, yesterday, yesterday),
        readActiveTimer(db),
        readLastRepeat(db),
      ]);
      if (current) setDay({ date, tasks, occurrences: [...selected, ...previous], timer, lastRepeat });
    };
    load().catch(() => {
      if (current) useUiStore.getState().showNotice('Your tasks could not be read.');
    });
    return () => {
      current = false;
    };
  }, [date, today, version]);

  return day;
}
