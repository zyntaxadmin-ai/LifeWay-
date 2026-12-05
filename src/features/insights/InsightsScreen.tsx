import { EmptyState, Screen, TopBar } from '@/ui/components';

export function InsightsScreen() {
  return (
    <Screen header={<TopBar title="Insights" showBack />}>
      <EmptyState message="Nothing to show yet." />
    </Screen>
  );
}
