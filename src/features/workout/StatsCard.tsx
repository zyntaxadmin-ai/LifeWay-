import { StyleSheet, View } from 'react-native';

import { Card, Icon, RollingNumber, Text } from '@/ui/components';
import type { IconName } from '@/ui/icons';
import { gap, size, spacing } from '@/ui/theme';

type StatsCardProps = {
  current: number;
  longest: number;
  month: number;
};

export function StatsCard({ current, longest, month }: StatsCardProps) {
  const numbers: { label: string; value: number; icon: IconName }[] = [
    { label: 'Current streak', value: current, icon: 'flame' },
    { label: 'Longest streak', value: longest, icon: 'trophy' },
    { label: 'This month', value: month, icon: 'calendar' },
  ];
  return (
    <View style={styles.row}>
      {numbers.map(({ label, value, icon }) => (
        <Card key={label} style={styles.tile}>
          <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.stat}>
            <Icon name={icon} size={size.iconSmall} color="primaryText" />
            <RollingNumber value={value} />
            <Text variant="caption">{label}</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: gap.card },
  tile: { flex: 1, paddingHorizontal: spacing.sm + spacing.xs },
  stat: { gap: spacing.xs },
});
