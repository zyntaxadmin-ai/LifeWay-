import { formatFullDate } from '@/domain/dates';
import { useUiStore } from '@/store/uiStore';
import { EmptyState, ProgressBar, Screen, Text, TopBar } from '@/ui/components';

export function RoutineScreen() {
  const today = useUiStore((state) => state.today);
  // A long date wraps after the weekday, keeping the day number with its month.
  const title = formatFullDate(today).replace(/(\d) /, '$1\u00A0');
  return (
    <Screen header={<TopBar title={title} showActions />}>
      <ProgressBar progress={0} accessibilityLabel="0 of 0 done" />
      <Text variant="caption">0 of 0 done</Text>
      <EmptyState message="No tasks for this day." />
    </Screen>
  );
}
