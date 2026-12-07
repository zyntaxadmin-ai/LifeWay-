import { writeAuraFrom } from '@/db/repositories/auraRepository';
import { saveHabitName } from '@/db/repositories/quitRepository';
import { mutate } from '@/store/mutate';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import type { FeatureId } from '@/domain/types';

/**
 * Saves the choices from onboarding and marks it done. Aura and Streak tracking
 * start today, so nothing earlier counts against the user. Returns the features
 * that are on, or null when nothing could be saved.
 */
export async function finishOnboarding(): Promise<FeatureId[] | null> {
  const { features, habit } = useOnboardingStore.getState();
  const today = useUiStore.getState().today;
  const name = habit.trim();
  const saved = await mutate(async (db) => {
    for (const feature of features) await writeAuraFrom(db, feature, today);
    if (features.includes('streak')) await saveHabitName(db, name === '' ? null : name, false, today);
  });
  if (!saved) return null;
  try {
    const settings = useSettingsStore.getState();
    await settings.set('features_enabled', features);
    await settings.set('onboarded', true);
  } catch {
    useUiStore.getState().showNotice('That change was not saved.');
    return null;
  }
  useOnboardingStore.getState().reset();
  return features;
}
