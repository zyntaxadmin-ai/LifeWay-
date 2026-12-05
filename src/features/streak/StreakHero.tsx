import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { QuitLog } from '@/domain/types';
import { Button, Text } from '@/ui/components';
import { gap, radius, shadow, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

type StreakHeroProps = {
  streak: number;
  log: QuitLog | undefined;
  /** A slip was just saved. */
  restarted: boolean;
  onClean: () => void;
  onSlip: () => void;
};

/** The one deep blue element of the screen: the streak and today's mark. */
export function StreakHero({ streak, log, restarted, onClean, onSlip }: StreakHeroProps) {
  const { colors } = useTheme();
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
    <View style={[styles.card, shadow.hero, { backgroundColor: colors.deep }]}>
      <View accessible accessibilityLabel={`${streak} ${caption}`} style={styles.count}>
        <Text variant="numberLarge" color="onPrimary">
          {streak}
        </Text>
        <Text color="onDeepMuted">{caption}</Text>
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
  card: { borderRadius: radius.large, padding: spacing.lg, gap: spacing.sm },
  count: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: gap.card },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: gap.card },
  main: { flexGrow: 1, alignSelf: 'center' },
});
