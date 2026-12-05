import { EmptyState, Screen, TopBar } from '@/ui/components';

export function StreakScreen() {
  return (
    <Screen tabbed header={<TopBar title="Streak" showActions />}>
      <EmptyState message="Nothing logged yet." />
    </Screen>
  );
}
