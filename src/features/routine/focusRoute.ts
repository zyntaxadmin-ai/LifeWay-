import type { Href } from 'expo-router';

import type { DateString } from '@/domain/dates';

/** Used in the address when a session's task has been deleted. */
export const NO_TASK = 'none';

export function focusRoute(taskId: string | null, date: DateString): Href {
  return { pathname: '/focus/[taskId]', params: { taskId: taskId ?? NO_TASK, date } };
}
