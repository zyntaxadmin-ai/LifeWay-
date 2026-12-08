import { useRouter } from 'expo-router';

import { useSettingsStore } from '@/store/settingsStore';
import { Screen, TopBar } from '@/ui/components';

import { NavRow, SettingsSection } from './rows';

export function SettingsScreen() {
  const router = useRouter();
  const streakOn = useSettingsStore((state) => state.settings.features_enabled.includes('streak'));
  return (
    <Screen header={<TopBar title="Settings" showBack />}>
      <SettingsSection>
        <NavRow icon="shield" title="Security" subtitle="PIN, fingerprint, recent apps" onPress={() => router.push('/settings/security')} />
        <NavRow icon="bell" title="Notifications" subtitle="Reminders and quiet hours" onPress={() => router.push('/settings/notifications')} />
        <NavRow icon="sliders" title="Preferences" subtitle="Week, theme, time, goals, features" onPress={() => router.push('/settings/preferences')} />
        {streakOn ? <NavRow icon="streak" title="Streak" onPress={() => router.push('/settings/streak')} /> : null}
        <NavRow icon="database" title="Data" subtitle="Backup, import, reset" onPress={() => router.push('/settings/data')} />
        <NavRow icon="info" title="About" onPress={() => router.push('/settings/about')} />
      </SettingsSection>
    </Screen>
  );
}
