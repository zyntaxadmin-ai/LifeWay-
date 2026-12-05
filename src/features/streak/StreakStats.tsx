import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';

type StreakStatsProps = { current: number; best: number; total: number; rate: number };

export function StreakStats({ current, best, total, rate }: StreakStatsProps) {
  const numbers = [
    { label: 'Current streak', value: String(current) },
    { label: 'Best streak', value: String(best) },
    { label: 'Total clean days', value: String(total) },
    { label: 'Clean rate, last 30 days', value: `${rate}%` },
  ];
  return (
    <Card style={styles.card}>
      {numbers.map(({ label, value }) => (
        <View key={label} accessible accessibilityLabel={`${label}: ${value}`} style={styles.stat}>
          <Text variant="numberMedium">{value}</Text>
          <Text variant="caption">{label}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md, columnGap: gap.card },
  // Two to a row.
  stat: { flexBasis: '45%', flexGrow: 1 },
});
