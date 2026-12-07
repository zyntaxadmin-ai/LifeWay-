import { useEffect } from 'react';

import { getDatabase } from '@/db/client';
import { listOccurrences, listTasks } from '@/db/repositories/tasksRepository';
import { findWorkoutLog } from '@/db/repositories/workoutRepository';
import { addDaysTo } from '@/domain/dates';
import { WINDOW_DAYS } from '@/domain/notificationPlan';
import { rebuildNotifications } from '@/services/notifications';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { useAppState } from '@/utils/useAppState';

const SETTLE_MS = 500;

/**
 * Keeps the seven day window of reminders current: on start, when the app comes
 * to the front, after midnight, when the timezone offset changes, and after any
 * change to tasks, workouts, streak entries or settings. Mount once, at the root.
 */
export function useNotificationWindow(ready: boolean): void {
  const today = useUiStore((state) => state.today);
  const offset = useUiStore((state) => state.timezoneOffset);
  const version = useUiStore((state) => state.dataVersion);
  const settings = useSettingsStore((state) => state.settings);
  const appState = useAppState();

  useEffect(() => {
    if (!ready || !settings.onboarded || appState !== 'active') return;
    let current = true;
    // Several changes in a row become one rebuild.
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const db = await getDatabase();
          const [tasks, occurrences, logged] = await Promise.all([
            listTasks(db),
            listOccurrences(db, today, addDaysTo(today, WINDOW_DAYS - 1)),
            findWorkoutLog(db, today),
          ]);
          if (!current) return;
          await rebuildNotifications({
            now: Date.now(),
            today,
            features: settings.features_enabled,
            tasks,
            occurrences,
            workoutLoggedToday: logged !== null,
            settings,
          });
        } catch {
          // Reminders are best effort. The next change tries again.
        }
      })();
    }, SETTLE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [ready, today, offset, version, settings, appState]);
}
