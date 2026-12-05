import Constants from 'expo-constants';

import { Divider, ListRow, Screen, Text, TopBar } from '@/ui/components';

export function SettingsScreen() {
  const version = Constants.expoConfig?.version ?? '';
  return (
    <Screen header={<TopBar title="Settings" showBack />}>
      <Text variant="sectionHeading" accessibilityRole="header">
        About
      </Text>
      <Divider />
      <ListRow title="LifeWay" subtitle={`Version ${version}`} />
      <Divider />
      <Text variant="secondary">All data stays on this device.</Text>
    </Screen>
  );
}
