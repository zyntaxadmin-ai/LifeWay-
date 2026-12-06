import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

import { getDatabase } from '@/db/client';
import { findQuitHabit } from '@/db/repositories/quitRepository';
import { selectStreakOpen, useLockStore } from '@/store/lockStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Button, EmptyState, Screen, TextField, TopBar } from '@/ui/components';

import { saveHabit } from './actions';
import { SettingsSection, SwitchRow } from './rows';

const NAME_MAX = 40;

export function StreakSettingsScreen() {
  const router = useRouter();
  const lockOn = useSettingsStore((state) => state.settings.streak_lock_enabled);
  const open = useLockStore(selectStreakOpen);
  const version = useUiStore((state) => state.dataVersion);
  const [name, setName] = useState('');
  const [shown, setShown] = useState(true);
  const [saved, setSaved] = useState('');
  const locked = lockOn && !open;

  // Nothing about the habit is read while the Streak lock is closed.
  useEffect(() => {
    if (locked) return;
    let current = true;
    getDatabase()
      .then(findQuitHabit)
      .then((habit) => {
        if (!current) return;
        const value = habit?.displayName ?? habit?.name ?? '';
        setName(value);
        setSaved(value);
        setShown(!(habit?.nameHidden ?? false));
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [locked, version]);

  if (locked) {
    return (
      <Screen header={<TopBar title="Streak" showBack />}>
        <EmptyState message="Streak is locked." actionLabel="Unlock" onAction={() => router.push('/lock')} />
      </Screen>
    );
  }

  const trimmed = name.trim();
  return (
    <Screen header={<TopBar title="Streak" showBack />}>
      <SettingsSection title="Habit">
        <TextField
          label="Habit name (optional, stays private)"
          value={name}
          onChangeText={setName}
          maxLength={NAME_MAX}
        />
        <SwitchRow
          title="Show habit name"
          subtitle="Shown under the Streak title."
          value={shown}
          onChange={(value) => {
            setShown(value);
            void saveHabit(trimmed || null, !value);
          }}
        />
      </SettingsSection>
      <Button
        label="Save name"
        variant="primary"
        disabled={trimmed === saved}
        onPress={() => void saveHabit(trimmed || null, !shown)}
      />
    </Screen>
  );
}
