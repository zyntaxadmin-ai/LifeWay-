import { StyleSheet, View } from 'react-native';

import { MILESTONES, nextMilestone } from '@/domain/cleanStreak';
import { Card, Text } from '@/ui/components';
import { gap, radius, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

export function Milestones({ streak }: { streak: number }) {
  const { colors } = useTheme();
  const next = nextMilestone(streak);
  return (
    <Card style={styles.card}>
      <Text variant="sectionHeading" accessibilityRole="header">
        Milestones
      </Text>
      <View style={styles.row}>
        {MILESTONES.map((days) => {
          const reached = streak >= days;
          return (
            <View
              key={days}
              accessible
              accessibilityLabel={`Day ${days}, ${reached ? 'reached' : 'not reached'}`}
              style={[styles.badge, reached && { backgroundColor: colors.primaryTint }]}
            >
              <Text variant="caption" weight="medium" color={reached ? 'primary' : 'textCaption'}>
                Day {days}
              </Text>
            </View>
          );
        })}
      </View>
      <Text variant="caption">{next ? `Next: ${next} days` : 'All milestones reached.'}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.tight },
  badge: { borderRadius: radius.pill, paddingHorizontal: gap.card, paddingVertical: spacing.xs },
});
