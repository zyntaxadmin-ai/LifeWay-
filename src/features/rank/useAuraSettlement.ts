import { useEffect } from 'react';

import { getDatabase } from '@/db/client';
import { settleAura } from '@/db/settle';
import { enqueueWrite } from '@/db/write';
import { useAuraStore } from '@/store/auraStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { newId } from '@/utils/id';

/**
 * Keeps Aura in step with the logs: when the app opens, after midnight, and after
 * every change to a task, workout or streak entry. Mount once, at the root.
 */
export function useAuraSettlement(): void {
  const today = useUiStore((state) => state.today);
  const version = useUiStore((state) => state.dataVersion);
  const features = useSettingsStore((state) => state.settings.features_enabled);

  useEffect(() => {
    let current = true;
    const run = async () => {
      const db = await getDatabase();
      // Queued with the other writes, so it never overlaps a transaction.
      const result = await enqueueWrite(() => settleAura(db, today, newId));
      if (current) useAuraStore.getState().apply(result.state, result.rankedUp);
    };
    run().catch(() => undefined);
    return () => {
      current = false;
    };
  }, [today, version, features]);
}
