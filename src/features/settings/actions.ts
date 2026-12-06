import { writeAuraFrom } from '@/db/repositories/auraRepository';
import { saveHabitName } from '@/db/repositories/quitRepository';
import type { FeatureId } from '@/domain/types';
import { mutate } from '@/store/mutate';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';

/**
 * Turns a feature on or off. Data is kept either way. Switching one on records the
 * day, so the days it was off never cost Aura.
 */
export async function setFeatureEnabled(feature: FeatureId, enabled: boolean): Promise<void> {
  try {
    if (enabled) await mutate((db) => writeAuraFrom(db, feature, useUiStore.getState().today));
    await useSettingsStore.getState().setFeature(feature, enabled);
  } catch {
    useUiStore.getState().showNotice('That change was not saved.');
  }
}

export const saveHabit = (name: string | null, hidden: boolean) =>
  mutate((db) => saveHabitName(db, name, hidden, useUiStore.getState().today));
