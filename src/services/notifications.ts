import * as Notifications from 'expo-notifications';

// Reminders are scheduled in phase 6. Settings can already ask for permission.
const FOCUS_CHANNEL = 'focus';
const CHANNELS = [
  { id: 'routine', name: 'Routine' },
  { id: 'workout', name: 'Workout' },
  { id: 'streak', name: 'Check in' },
] as const;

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
      content: { title: 'LifeWay', body: 'Focus session finished.' },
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
export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.dismissAllNotificationsAsync();
  } catch {
    // Nothing was scheduled.
  }
}
