import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { rankProgress, toNextText, formatAura } from '@/domain/rank';
import { useAuraStore } from '@/store/auraStore';
import { Icon, Press, ProgressBar, RollingNumber, Text } from '@/ui/components';
import { radius, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { RankEmblem } from './RankEmblem';

/** Rank and Aura, set into the Routine canopy. Opens the Rank screen. */
export function RankCard() {
  const router = useRouter();
  const { colors } = useTheme();
  const { total, rank } = useAuraStore((store) => store.state);
  const announcement = useAuraStore((store) => store.announcement);
  const progress = rankProgress(total, rank);
  const line = announcement ?? toNextText(progress);
  const spoken = `Rank ${progress.name}, ${formatAura(total)} Aura, ${line}`;

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint="Opens the Rank screen"
      onPress={() => router.push('/rank')}
      scaleTo={0.98}
      style={[styles.card, { backgroundColor: colors.deepRaised }]}
    >
      <RankEmblem rank={rank} size={size.emblem} animate />
      <View style={styles.details}>
        <View style={styles.names}>
          <Text variant="sectionHeading" color="onPrimary" style={styles.name}>
            {progress.name}
          </Text>
          <Icon name="zap" size={size.iconSmall} color="aura" />
          <RollingNumber value={formatAura(total)} variant="sectionHeading" color="aura" />
          <Text variant="caption" color="onDeepMuted">
            Aura
          </Text>
        </View>
        <ProgressBar
          onDeep
          progress={progress.fraction}
          accessibilityLabel={progress.next ? `Progress to ${progress.next.name}` : 'Top rank'}
        />
        <Text variant="caption" color="onDeepMuted">
          {line}
        </Text>
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
  },
  details: { flex: 1, gap: spacing.sm },
  names: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.xs },
  name: { flexGrow: 1 },
});
