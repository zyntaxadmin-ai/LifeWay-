import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { focusRoute } from './focusRoute';
import { loadActiveTimer } from './focusSession';

let checked = false;

/** After a cold start, goes back to a focus session that was left open. */
export function useResumeFocus(): void {
  const router = useRouter();
  useEffect(() => {
    if (checked) return;
    checked = true;
    loadActiveTimer()
      .then((timer) => {
        if (timer) router.push(focusRoute(timer.taskId, timer.occurrenceDate));
      })
      .catch(() => undefined);
  }, [router]);
}
