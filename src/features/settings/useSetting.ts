import { useCallback } from 'react';

import type { SettingKey, Settings } from '@/domain/settings';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';

/** A setting and a function that saves it. A failed save shows a plain notice. */
export function useSetting<K extends SettingKey>(key: K): [Settings[K], (value: Settings[K]) => void] {
  const value = useSettingsStore((state) => state.settings[key]);
  const save = useCallback(
    (next: Settings[K]) => {
      useSettingsStore
        .getState()
        .set(key, next)
        .catch(() => useUiStore.getState().showNotice('That change was not saved.'));
    },
    [key],
  );
  return [value, save];
}
