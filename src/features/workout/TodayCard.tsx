import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { WorkoutLog } from '@/domain/types';
import { Button, Text } from '@/ui/components';
import { gap, radius, shadow, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { summary } from './describe';

type TodayCardProps = {
  log: WorkoutLog | undefined;
  onChoose: (status: WorkoutLog['status']) => void;
  onClear: () => void;
  onDetails: () => void;
};

/** The one deep blue element of the screen: today's question, or its answer. */
export function TodayCard({ log, onChoose, onClear, onDetails }: TodayCardProps) {
  const { colors } = useTheme();
  const [changing, setChanging] = useState(false);
  const asking = !log || changing;

  const choose = (status: WorkoutLog['status']) => {
    setChanging(false);
    onChoose(status);
  };

  const title = asking
    ? 'Worked out today?'
    : log.status === 'done'
      ? 'Done today.'
      : 'Rest day today.';
  const detail =
    !asking && log.status === 'done'
      ? [summary(log), log.note].filter(Boolean).join('. ')
      : null;

  return (
    <View style={[styles.card, shadow.hero, { backgroundColor: colors.deep }]}>
      <Text variant="screenTitle" color="onPrimary" accessibilityRole="header">
        {title}
      </Text>
      {detail ? (
        <Text variant="secondary" color="onDeepMuted">
          {detail}
        </Text>
      ) : null}
      <View style={styles.actions}>
        {asking ? (
          <>
            <Button variant="onDeep" label="Yes" onPress={() => choose('done')} style={styles.yes} />
            <Button variant="onDeepOutline" label="Rest day" onPress={() => choose('rest')} />
            {log ? (
              <>
                <Button
                  variant="onDeepText"
                  label="Clear"
                  accessibilityLabel="Clear today's entry"
                  onPress={() => {
                    setChanging(false);
                    onClear();
                  }}
                />
                <Button variant="onDeepText" label="Cancel" onPress={() => setChanging(false)} />
              </>
            ) : null}
          </>
        ) : (
          <>
            {log.status === 'done' ? (
              <Button variant="onDeepOutline" label="Details" onPress={onDetails} />
            ) : null}
            <Button
              variant="onDeepText"
              label="Change"
              accessibilityLabel="Change today's entry"
              onPress={() => setChanging(true)}
            />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large, padding: spacing.lg, gap: spacing.sm },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: gap.card,
    paddingTop: spacing.xs,
  },
  yes: { flexGrow: 1, alignSelf: 'center' },
});
