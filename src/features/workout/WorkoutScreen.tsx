import { EmptyState, Screen, TopBar } from '@/ui/components';

export function WorkoutScreen() {
  return (
    <Screen header={<TopBar title="Workout" showActions />}>
      <EmptyState message="Nothing logged yet." />
    </Screen>
  );
}
