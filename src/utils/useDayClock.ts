import { useEffect } from 'react';
import { AppState } from 'react-native';

import { msUntilNextMidnight } from '@/domain/dates';
import { useUiStore } from '@/store/uiStore';

const OFFSET_CHECK_MS = 60_000;
const PAST_MIDNIGHT_MS = 100;

/**
 * Keeps "today" current: when the app returns to the front, at the next local
 * midnight, and when the timezone offset changes. Mount once, at the root.
 */
export function useDayClock(): void {
  const refresh = useUiStore((state) => state.refreshClock);
  const day = useUiStore((state) => state.today);
  const offset = useUiStore((state) => state.timezoneOffset);

  useEffect(() => {
    refresh();
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    const offsetCheck = setInterval(() => refresh(), OFFSET_CHECK_MS);
    return () => {
      appState.remove();
      clearInterval(offsetCheck);
    };
  }, [refresh]);

  useEffect(() => {
    const midnight = setTimeout(() => refresh(), msUntilNextMidnight() + PAST_MIDNIGHT_MS);
    return () => clearTimeout(midnight);
  }, [day, offset, refresh]);
}
