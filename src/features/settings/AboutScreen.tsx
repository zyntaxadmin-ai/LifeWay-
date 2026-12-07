import Constants from 'expo-constants';

import { Screen, Text, TopBar } from '@/ui/components';

import { SettingsSection } from './rows';
import { ListRow } from '@/ui/components';

export function AboutScreen() {
  const version = Constants.expoConfig?.version ?? '';
  return (
    <Screen header={<TopBar title="About" showBack />}>
      <SettingsSection title="Life Line">
        <ListRow title="Version" subtitle={version} />
      </SettingsSection>
      <Text variant="secondary">Build discipline & Aura. All data stays on this device.</Text>
    </Screen>
  );
}
