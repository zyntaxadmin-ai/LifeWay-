import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { WorkoutLog } from '@/domain/types';
import { Button, Ring, RollingNumber, Text } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { summary } from './describe';

type TodayCardProps = {
  log: WorkoutLog | undefined;
  /** Done days this week, and how many the user is aiming for. */
  week: number;
  goal: number;
  onChoose: (status: WorkoutLog['status']) => void;
  onClear: () => void;
  onDetails: () => void;
};

/** The Workout canopy: today's question or its answer, beside the weekly goal. */
export function TodayCard({ log, week, goal, onChoose, onClear, onDetails }: TodayCardProps) {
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
    <View style={styles.wrap}>
      <View style={styles.top}>
        <View style={styles.words}>
          <Text variant="sectionHeading" color="onPrimary" accessibilityRole="header">
            {title}
          </Text>
          <Text variant="secondary" color="onDeepMuted">
            {detail || (goal > week ? `${goal - week} more to your weekly goal.` : 'Weekly goal reached.')}
          </Text>
        </View>
        <Ring
          onDeep
          size={116}
          stroke={9}
          ticks={40}
          progress={goal > 0 ? week / goal : 0}
          color={week >= goal ? colors.aura : undefined}
          accessibilityLabel={`Weekly goal, ${week} of ${goal} days`}
        >
          <RollingNumber value={`${week}/${goal}`} variant="sectionHeading" color="onPrimary" />
          <Text variant="caption" color="onDeepMuted">
            this week
          </Text>
        </Ring>
      </View>
      <View style={styles.actions}>
        {asking ? (
          <>
            <Button variant="onDeep" icon="check" label="Yes" onPress={() => choose('done')} style={styles.yes} />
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
  wrap: { gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  words: { flex: 1, gap: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.card },
  yes: { flexGrow: 1, alignSelf: 'center' },
});
