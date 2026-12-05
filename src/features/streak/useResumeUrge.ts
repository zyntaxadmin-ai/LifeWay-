import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { loadActiveUrge } from './urgeSession';

let checked = false;

/** After a cold start, goes back to an urge session that was left open. */
export function useResumeUrge(): void {
  const router = useRouter();
  useEffect(() => {
    if (checked) return;
    checked = true;
    loadActiveUrge()
      .then((session) => {
        if (session) router.push('/urge');
      })
      .catch(() => undefined);
  }, [router]);
}
