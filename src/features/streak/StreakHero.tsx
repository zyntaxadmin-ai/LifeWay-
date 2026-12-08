import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { QuitLog } from '@/domain/types';
import { Button, RollingNumber, Text } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';

type StreakHeroProps = {
  streak: number;
  log: QuitLog | undefined;
  /** A slip was just saved. */
  restarted: boolean;
  onClean: () => void;
  onSlip: () => void;
};

/** The Streak canopy: the count, large, and today's mark under it. */
export function StreakHero({ streak, log, restarted, onClean, onSlip }: StreakHeroProps) {
  const [changing, setChanging] = useState(false);
  const asking = !log || changing;
  const caption = streak === 1 ? 'day clean' : 'days clean';
  const status = restarted
    ? 'Streak restarted. Continue from today.'
    : asking
      ? null
      : log.status === 'clean'
        ? 'Today is marked clean.'
        : 'Today has a slip.';

  return (
    <View style={styles.wrap}>
      <View accessible accessibilityLabel={`${streak} ${caption}`} style={styles.count}>
        <RollingNumber value={streak} variant="numberLarge" color="onPrimary" />
        <Text color="onDeepMuted" style={styles.caption}>
          {caption}
        </Text>
      </View>
      {status ? (
        <Text variant="secondary" color="onPrimary" accessibilityLiveRegion="polite">
          {status}
        </Text>
      ) : null}
      <View style={styles.actions}>
        {asking ? (
          <>
            <Button
              variant="onDeep"
              icon="check"
              label="Mark today clean"
              onPress={() => {
                setChanging(false);
                onClean();
              }}
              style={styles.main}
            />
            <Button
              variant="onDeepOutline"
              label="I slipped"
              onPress={() => {
                setChanging(false);
                onSlip();
              }}
            />
            {log ? (
              <Button variant="onDeepText" label="Cancel" onPress={() => setChanging(false)} />
            ) : null}
          </>
        ) : (
          <Button
            variant="onDeepText"
            label="Change"
            accessibilityLabel="Change today's mark"
            onPress={() => setChanging(true)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  // Sits on the baseline of the large figure.
  caption: { paddingBottom: spacing.sm + spacing.xs },
  count: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: gap.card },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.card },
  main: { flexGrow: 1, alignSelf: 'center' },
});
