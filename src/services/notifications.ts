import * as Notifications from 'expo-notifications';

// Phase 2 only needs the focus timer. Reminders are added in phase 6.
const FOCUS_CHANNEL = 'focus';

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
