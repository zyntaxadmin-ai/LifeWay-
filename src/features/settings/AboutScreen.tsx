import Constants from 'expo-constants';

import { Screen, Text, TopBar } from '@/ui/components';

import { SettingsSection } from './rows';
import { ListRow } from '@/ui/components';

export function AboutScreen() {
  const version = Constants.expoConfig?.version ?? '';
  return (
    <Screen header={<TopBar title="About" showBack />}>
      <SettingsSection title="LifeWay">
        <ListRow title="Version" subtitle={version} />
      </SettingsSection>
      <Text variant="secondary">All data stays on this device.</Text>
    </Screen>
  );
}
