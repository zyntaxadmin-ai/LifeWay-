import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatShortDate } from '@/domain/dates';
import type { WorkoutLog } from '@/domain/types';
import { Card, Text } from '@/ui/components';
import { gap, opacity } from '@/ui/theme';

import { summary } from './describe';

type HistoryRowProps = { log: WorkoutLog; onOpen: (log: WorkoutLog) => void };

export const HistoryRow = memo(function HistoryRow({ log, onOpen }: HistoryRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[formatShortDate(log.date), summary(log), log.note, 'edit']
        .filter(Boolean)
        .join(', ')}
      onPress={() => onOpen(log)}
      style={({ pressed }) => pressed && { opacity: opacity.pressed }}
    >
      <Card>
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
      </Card>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.card },
  date: { flexGrow: 1 },
});
