import { EmptyState, Screen, TopBar } from '@/ui/components';

export function InsightsScreen() {
  return (
    <Screen header={<TopBar title="Insights" showBack />} edges={['top', 'left', 'right', 'bottom']}>
      <EmptyState message="Nothing to show yet." />
    </Screen>
  );
}
