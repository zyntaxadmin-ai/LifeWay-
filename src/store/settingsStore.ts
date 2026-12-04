import { create } from 'zustand';

import { readSettings, writeSetting } from '@/db/repositories/settingsRepository';
import type { Database } from '@/db/types';
import { DEFAULT_SETTINGS, withFeature, type SettingKey, type Settings } from '@/domain/settings';
import type { FeatureId } from '@/domain/types';

type SettingsState = {
  settings: Settings;
  db: Database | null;
  load: (db: Database) => Promise<void>;
  set: <K extends SettingKey>(key: K, value: Settings[K]) => Promise<void>;
  setFeature: (feature: FeatureId, enabled: boolean) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>()((set, get) => ({
  settings: DEFAULT_SETTINGS,
  db: null,

  load: async (db) => {
    const settings = await readSettings(db);
    set({ db, settings });
  },

  // SQLite is written first, so the screen never shows a value that was not saved.
  set: async (key, value) => {
    const { db } = get();
    if (!db) throw new Error('Settings were changed before they were loaded.');
    await writeSetting(db, key, value);
    set((state) => ({ settings: { ...state.settings, [key]: value } }));
  },

  setFeature: async (feature, enabled) => {
    const next = withFeature(get().settings.features_enabled, feature, enabled);
    await get().set('features_enabled', next);
  },
}));
