import { Redirect } from 'expo-router';

import { enabledTrackers, trackers } from '@/features/registry';
import { useSettingsStore } from '@/store/settingsStore';

export default function Index() {
  const enabled = useSettingsStore((state) => state.settings.features_enabled);
  const first = enabledTrackers(enabled)[0] ?? trackers[0]!;
  return <Redirect href={first.route} />;
}
