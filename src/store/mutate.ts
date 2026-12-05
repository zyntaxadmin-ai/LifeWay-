import { getDatabase } from '@/db/client';
import type { Database } from '@/db/types';
import { enqueueWrite } from '@/db/write';

import { useUiStore } from './uiStore';

/**
 * Changes domain data: writes are queued, screens are told to reload, and a
 * failure is shown to the user. Returns false when nothing was saved.
 */
export async function mutate(change: (db: Database) => Promise<void>): Promise<boolean> {
  try {
    const db = await getDatabase();
    await enqueueWrite(() => change(db));
    return true;
  } catch {
    useUiStore.getState().showNotice('That change was not saved.');
    return false;
  } finally {
    useUiStore.getState().dataChanged();
  }
}
