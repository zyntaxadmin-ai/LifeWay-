import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatShortDate } from '@/domain/dates';
import type { WorkoutLog } from '@/domain/types';
import { Card, Icon, Press, Text } from '@/ui/components';
import { gap, radius, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { summary } from './describe';

type HistoryRowProps = { log: WorkoutLog; onOpen: (log: WorkoutLog) => void };

export const HistoryRow = memo(function HistoryRow({ log, onOpen }: HistoryRowProps) {
  const { colors } = useTheme();
  const done = log.status === 'done';
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={[formatShortDate(log.date), summary(log), log.note, 'edit']
        .filter(Boolean)
        .join(', ')}
      onPress={() => onOpen(log)}
      scaleTo={0.98}
    >
      <Card style={styles.card}>
        <View style={[styles.tile, { backgroundColor: done ? colors.primaryTint : colors.field }]}>
          <Icon name={done ? 'workout' : 'moon'} size={size.iconSmall} color={done ? 'primaryText' : 'textSecondary'} />
        </View>
        <View style={styles.body}>
          <View style={styles.top}>
            <Text variant="taskTitle" style={styles.date}>
              {formatShortDate(log.date)}
            </Text>
            <Text variant="secondary">{summary(log)}</Text>
          </View>
          {log.note ? (
            <Text variant="secondary" numberOfLines={1}>
              {log.note}
            </Text>
          ) : null}
        </View>
      </Card>
    </Press>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: gap.card },
  tile: {
    width: size.iconTile,
    height: size.iconTile,
    borderRadius: radius.day,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: spacing.xs },
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.card },
  date: { flexGrow: 1 },
});
