import { useEffect, useRef, useState } from 'react';

import { getDatabase } from '@/db/client';
import { findQuitHabit, listQuitLogs } from '@/db/repositories/quitRepository';
import type { QuitHabit, QuitLog } from '@/domain/types';
import { useUiStore } from '@/store/uiStore';

import { beginTracking } from './actions';

export type StreakData = { habit: QuitHabit; logs: QuitLog[] };

/**
 * The habit and every entry, read again after every change. Tracking starts the
 * first time this is read. null until then.
 */
export function useStreak(): StreakData | null {
  const version = useUiStore((state) => state.dataVersion);
  const [data, setData] = useState<StreakData | null>(null);

  // A failed save also bumps the version, so it is tried only once.
  const starting = useRef(false);

  useEffect(() => {
    let current = true;
    const load = async () => {
      const db = await getDatabase();
      const habit = await findQuitHabit(db);
      // Saving bumps the data version, which reads again.
      if (!habit) {
        if (starting.current) return;
        starting.current = true;
        await beginTracking(useUiStore.getState().today);
        return;
      }
      const logs = await listQuitLogs(db);
      if (current) setData({ habit, logs });
    };
    load().catch(() => {
      if (current) useUiStore.getState().showNotice('Your streak could not be read.');
    });
    return () => {
      current = false;
    };
  }, [version]);

  return data;
}
