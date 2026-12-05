import { StyleSheet, View } from 'react-native';

import { Card, Divider, Text } from '@/ui/components';
import { Ring } from '@/ui/components/Ring';
import { gap, spacing } from '@/ui/theme';

type StatsCardProps = {
  current: number;
  longest: number;
  month: number;
  week: number;
  goal: number;
};

export function StatsCard({ current, longest, month, week, goal }: StatsCardProps) {
  const numbers = [
    { label: 'Current streak', value: current },
    { label: 'Longest streak', value: longest },
    { label: 'This month', value: month },
  ];
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        {numbers.map(({ label, value }) => (
          <View key={label} accessible accessibilityLabel={`${label}: ${value}`} style={styles.stat}>
            <Text variant="numberMedium">{value}</Text>
            <Text variant="caption">{label}</Text>
          </View>
        ))}
      </View>
      <Divider />
      <View style={styles.goal}>
        <View style={styles.goalText}>
          <Text variant="taskTitle">Weekly goal</Text>
          <Text variant="secondary">Done days this week.</Text>
        </View>
        <Ring value={week} goal={goal} caption={`${week} of ${goal} days`} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', gap: gap.card },
  stat: { flex: 1 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  goalText: { flex: 1 },
});
