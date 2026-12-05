import { getDatabase } from '@/db/client';
import {
  insertFocusSession,
  readActiveTimer,
  writeActiveTimer,
} from '@/db/repositories/focusRepository';
import { markTaskDone } from '@/db/repositories/tasksRepository';
import type { Database } from '@/db/types';
import { today } from '@/domain/dates';
import {
  elapsedSeconds,
  isFinished,
  pauseTimer,
  resumeTimer,
  type FocusTimer,
} from '@/domain/focusTimer';
import { cancelNotification, scheduleFocusEnd } from '@/services/notifications';
import { mutate } from '@/store/mutate';

/** Writes the focus_sessions row for a timer. Safe to call more than once. */
async function record(db: Database, timer: FocusTimer): Promise<void> {
  const now = Date.now();
  await insertFocusSession(db, {
    id: timer.id,
    taskId: timer.taskId,
    date: today(new Date(timer.startedAt)),
    plannedSeconds: timer.plannedSeconds,
    actualSeconds: elapsedSeconds(timer, now),
    completed: isFinished(timer, now),
    startedAt: timer.startedAt,
  });
}

/**
 * Schedules the end notification and remembers its id. It runs beside the
 * timer, because asking for permission waits for the user.
 */
async function attachNotification(timer: FocusTimer): Promise<void> {
  if (timer.endsAt === null) return;
  const notificationId = await scheduleFocusEnd(timer.endsAt);
  if (!notificationId) return;
  await mutate(async (db) => {
    const active = await readActiveTimer(db);
    if (active?.id === timer.id && active.endsAt === timer.endsAt) {
      await writeActiveTimer(db, { ...active, notificationId });
    } else {
      // Paused or stopped while this was being scheduled.
      await cancelNotification(notificationId);
    }
  });
}

export async function loadActiveTimer(): Promise<FocusTimer | null> {
  return readActiveTimer(await getDatabase());
}

export async function begin(timer: FocusTimer): Promise<boolean> {
  const saved = await mutate((db) => writeActiveTimer(db, timer));
  if (saved) void attachNotification(timer);
  return saved;
}

/** Pauses or resumes the stored timer and returns it. */
export async function togglePause(id: string): Promise<FocusTimer | null> {
  let result: FocusTimer | null = null;
  let cancel: string | null = null;
  const saved = await mutate(async (db) => {
    const active = await readActiveTimer(db);
    if (active?.id !== id) return;
    const now = Date.now();
    result = active.endsAt === null ? resumeTimer(active, now) : pauseTimer(active, now);
    if (result.endsAt === null) cancel = active.notificationId;
    await writeActiveTimer(db, result);
  });
  if (!saved) return null;
  await cancelNotification(cancel);
  const next = result as FocusTimer | null;
  if (next && next.endsAt !== null) void attachNotification(next);
  return next;
}

/** Records a session that reached zero. The timer stays until it is closed. */
export const recordFinished = (timer: FocusTimer) => mutate((db) => record(db, timer));

/** Ends a session, finished or not: records it and forgets the timer. */
export async function endSession(id: string, markDone = false): Promise<boolean> {
  let cancel: string | null = null;
  const saved = await mutate(async (db) => {
    const active = await readActiveTimer(db);
    if (active?.id !== id) return;
    cancel = active.notificationId;
    await db.withTransactionAsync(async () => {
      await record(db, active);
      if (markDone && active.taskId) {
        await markTaskDone(db, active.taskId, active.occurrenceDate, Date.now());
      }
      await writeActiveTimer(db, null);
    });
  });
  // After a finished session the notification has fired and should stay visible.
  if (saved) await cancelNotification(cancel);
  return saved;
}
