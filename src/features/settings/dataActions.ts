import Constants from 'expo-constants';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getDatabase } from '@/db/client';
import { SCHEMA_VERSION } from '@/db/migrations';
import { readBackup, replaceAllData, wipeDatabase } from '@/db/repositories/backupRepository';
import { settleAura } from '@/db/settle';
import { enqueueWrite } from '@/db/write';
import { parseBackup, type ParsedBackup } from '@/domain/backup';
import { today } from '@/domain/dates';
import { cancelAllNotifications } from '@/services/notifications';
import { wipeSecurity } from '@/services/security';
import { useAuraStore } from '@/store/auraStore';
import { useLockStore } from '@/store/lockStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { newId } from '@/utils/id';

export type ExportResult = 'shared' | 'unavailable' | 'failed';

/**
 * Writes the backup to a temporary file, opens the share sheet, and records the
 * time once the sheet closes. The file holds Streak data, so it is deleted again.
 */
export async function exportBackup(): Promise<ExportResult> {
  let file: File | null = null;
  try {
    if (!(await Sharing.isAvailableAsync())) return 'unavailable';
    const db = await getDatabase();
    const version = Constants.expoConfig?.version ?? '';
    const backup = await readBackup(db, SCHEMA_VERSION, version, Date.now());
    file = new File(Paths.cache, `lifeline-backup-${today()}.json`);
    file.create({ overwrite: true });
    await file.write(JSON.stringify(backup));
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Export backup' });
    await useSettingsStore.getState().set('last_backup_at', Date.now());
    return 'shared';
  } catch {
    return 'failed';
  } finally {
    try {
      file?.delete();
    } catch {
      // The system already removed it.
    }
  }
}

export type PickResult =
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string }
  | { kind: 'ok'; backup: ParsedBackup };

/** Lets the user pick a file and checks it. Nothing is changed here. */
export async function pickBackup(): Promise<PickResult> {
  let copy: File | null = null;
  try {
    const picked = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
    const asset = picked.canceled ? null : picked.assets[0];
    if (!asset) return { kind: 'cancelled' };
    copy = new File(asset.uri);
    const parsed = parseBackup(await copy.text(), SCHEMA_VERSION);
    return parsed.ok ? { kind: 'ok', backup: parsed.backup } : { kind: 'error', message: parsed.message };
  } catch {
    return { kind: 'error', message: 'This file could not be read. Nothing was changed.' };
  } finally {
    try {
      copy?.delete();
    } catch {
      // The copy is in the cache, which the system clears.
    }
  }
}

/** Replaces all data in one transaction. On any error the current data is untouched. */
export async function applyBackup(backup: ParsedBackup): Promise<boolean> {
  try {
    const db = await getDatabase();
    await enqueueWrite(() => replaceAllData(db, backup));
    await useSettingsStore.getState().load(db);
    const result = await enqueueWrite(() => settleAura(db, today(), newId, false));
    useAuraStore.getState().apply(result.state, false);
    useUiStore.getState().dataChanged();
    return true;
  } catch {
    return false;
  }
}

/** Deletes the database, the PIN and every scheduled notification. */
export async function resetEverything(): Promise<boolean> {
  try {
    const db = await getDatabase();
    await enqueueWrite(() => wipeDatabase(db));
    await wipeSecurity();
    await cancelAllNotifications();
    await useSettingsStore.getState().load(db);
    useLockStore.getState().init(false);
    useAuraStore.getState().reset();
    useOnboardingStore.getState().reset();
    useUiStore.getState().dataChanged();
    return true;
  } catch {
    return false;
  }
}
