import { useRouter } from 'expo-router';
import { useState } from 'react';

import type { ParsedBackup } from '@/domain/backup';
import { summarize } from '@/domain/backup';
import { formatDayFromTime } from '@/domain/dates';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Dialog, ListRow, Screen, TopBar } from '@/ui/components';

import { applyBackup, exportBackup, pickBackup } from './dataActions';
import { ResetFlow } from './ResetFlow';
import { NavRow, SettingsSection } from './rows';

export function DataScreen() {
  const router = useRouter();
  const lastBackup = useSettingsStore((state) => state.settings.last_backup_at);
  const [warning, setWarning] = useState(false);
  const [pending, setPending] = useState<ParsedBackup | null>(null);
  const [resetting, setResetting] = useState(false);
  const notice = useUiStore((state) => state.showNotice);

  const share = async () => {
    setWarning(false);
    const result = await exportBackup();
    if (result === 'unavailable') notice('Sharing is not available on this device.');
    else if (result === 'failed') notice('The backup could not be exported.');
  };

  const importFile = async () => {
    const picked = await pickBackup();
    if (picked.kind === 'ok') setPending(picked.backup);
    else if (picked.kind === 'error') notice(picked.message);
  };

  const replace = async () => {
    const backup = pending;
    setPending(null);
    if (!backup) return;
    notice((await applyBackup(backup)) ? 'Backup restored.' : 'The backup could not be restored. Your data is unchanged.');
  };

  return (
    <>
      <Screen header={<TopBar title="Data" showBack />}>
        <SettingsSection title="Backup">
          <NavRow
            title="Export backup"
            subtitle={`Last backup: ${lastBackup === null ? 'Never' : formatDayFromTime(lastBackup)}`}
            onPress={() => setWarning(true)}
          />
          <NavRow title="Import backup" onPress={() => void importFile()} />
        </SettingsSection>
        <SettingsSection title="Reset">
          <NavRow title="Reset all data" onPress={() => setResetting(true)} />
        </SettingsSection>
        <ListRow title="Backups are not encrypted." subtitle="Keep the file somewhere private." />
      </Screen>
      <Dialog
        visible={warning}
        title="Export backup"
        message="This file is not encrypted and includes Streak data."
        onClose={() => setWarning(false)}
        actions={[
          { label: 'Cancel', onPress: () => setWarning(false) },
          { label: 'Continue', onPress: () => void share() },
        ]}
      />
      <Dialog
        visible={pending !== null}
        title="Replace all current data?"
        message={`The file has: ${pending ? summarize(pending).join(', ') : ''}. Your PIN and lock settings stay as they are.`}
        onClose={() => setPending(null)}
        actions={[
          { label: 'Cancel', onPress: () => setPending(null) },
          { label: 'Replace all current data', quiet: true, onPress: () => void replace() },
        ]}
      />
      <ResetFlow visible={resetting} onClose={() => setResetting(false)} onDone={() => { setResetting(false); router.replace('/'); }} />
    </>
  );
}
