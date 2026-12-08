import { StyleSheet, View } from 'react-native';

import { Card, RollingNumber, Text } from '@/ui/components';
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
    <View style={styles.grid}>
      {numbers.map(({ label, value }) => (
        <Card key={label} style={styles.tile}>
          <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.stat}>
            <RollingNumber value={value} />
            <Text variant="caption">{label}</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.card },
  // Two to a row.
  tile: { flexBasis: '45%', flexGrow: 1 },
  stat: { gap: spacing.xs },
});
