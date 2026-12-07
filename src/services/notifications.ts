import * as Notifications from 'expo-notifications';

import {
  ID_PREFIX,
  planNotifications,
  type NotificationChannel,
  type NotificationTarget,
  type PlanInput,
} from '@/domain/notificationPlan';

const FOCUS_CHANNEL = 'focus';
const CHANNELS: readonly { id: NotificationChannel; name: string }[] = [
  { id: 'routine', name: 'Routine' },
  { id: 'workout', name: 'Workout' },
  { id: 'streak', name: 'Check in' },
];

/** Scheduling changes run one after another, so two rebuilds never interleave. */
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function allowed(): Promise<boolean> {
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }
  return permission.granted;
}

/**
 * Schedules the end of a focus session. Returns null when notifications are not
 * allowed or cannot be scheduled. The timer works without one.
 */
export async function scheduleFocusEnd(endsAt: number): Promise<string | null> {
  try {
    // Android 13 asks for permission only once a channel exists.
    await Notifications.setNotificationChannelAsync(FOCUS_CHANNEL, {
      name: 'Focus',
      importance: Notifications.AndroidImportance.HIGH,
    });
    if (!(await allowed()) || endsAt <= Date.now()) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Life Line', body: 'Focus session finished.' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: endsAt,
        channelId: FOCUS_CHANNEL,
      },
    });
  } catch {
    return null;
  }
}

export async function cancelNotification(id: string | null): Promise<void> {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // It has already fired or never existed.
  }
}

export type NotificationAccess = 'granted' | 'blocked' | 'undetermined';

export async function notificationAccess(): Promise<NotificationAccess> {
  try {
    const permission = await Notifications.getPermissionsAsync();
    if (permission.granted) return 'granted';
    return permission.canAskAgain ? 'undetermined' : 'blocked';
  } catch {
    return 'undetermined';
  }
}

/**
 * Asks for permission, the first time a reminder is turned on. Android 13 only
 * shows the question once a channel exists, so the channels are made first.
 */
export async function requestNotificationAccess(): Promise<NotificationAccess> {
  try {
    for (const channel of CHANNELS) {
      await Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    await allowed();
  } catch {
    // The access check below reports what is true.
  }
  return notificationAccess();
}

/** Cancels every scheduled notification, such as after all data is reset. */
export function cancelAllNotifications(): Promise<void> {
  return enqueue(async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.dismissAllNotificationsAsync();
    } catch {
      // Nothing was scheduled.
    }
  });
}

async function ensureChannels(): Promise<void> {
  for (const channel of CHANNELS) {
    await Notifications.setNotificationChannelAsync(channel.id, {
      name: channel.name,
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

async function cancelPlanned(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const item of scheduled) {
    if (item.identifier.startsWith(ID_PREFIX)) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  }
}

/**
 * Replaces the rolling seven day window with a fresh one. Without permission
 * nothing is scheduled, and the app never asks from here. The focus timer end
 * notification is not touched. Returns how many reminders were scheduled.
 */
export function rebuildNotifications(input: PlanInput): Promise<number> {
  return enqueue(async () => {
    try {
      const permission = await Notifications.getPermissionsAsync();
      await cancelPlanned();
      if (!permission.granted) return 0;
      await ensureChannels();
      const plan = planNotifications(input);
      for (const item of plan) {
        await Notifications.scheduleNotificationAsync({
          identifier: item.id,
          content: {
            title: item.title,
            body: item.body,
            data: { target: item.target },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: item.at,
            channelId: item.channel,
          },
        });
      }
      return plan.length;
    } catch {
      return 0;
    }
  });
}

const TARGETS: readonly NotificationTarget[] = ['routine', 'review', 'workout', 'streak', 'backup'];

/** Where a tapped reminder should lead, or null for one that leads nowhere. */
export function targetOf(response: Notifications.NotificationResponse | null | undefined): NotificationTarget | null {
  const value: unknown = response?.notification.request.content.data?.target;
  return TARGETS.find((target) => target === value) ?? null;
}
