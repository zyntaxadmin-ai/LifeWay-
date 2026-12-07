import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

import { targetOf } from '@/services/notifications';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';

/**
 * Opens the right screen when a reminder is tapped, also when the tap started the
 * app. Mount inside the tab layout, where the navigator exists.
 */
export function useNotificationTaps(): void {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!response) return;
    const key = `${response.notification.request.identifier}:${response.notification.date}`;
    if (handled.current === key) return;
    handled.current = key;
    if (!useSettingsStore.getState().settings.onboarded) return;

    switch (targetOf(response)) {
      case 'routine':
        router.navigate('/routine');
        break;
      case 'review':
        useUiStore.getState().requestReview(true);
        router.navigate('/routine');
        break;
      case 'workout':
        router.navigate('/workout');
        break;
      case 'streak':
        router.navigate('/streak');
        break;
      case 'backup':
        router.navigate('/settings/data');
        break;
      case null:
        break;
    }
  }, [response, router]);
}
