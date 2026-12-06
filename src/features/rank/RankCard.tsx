import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { rankProgress, toNextText, formatAura } from '@/domain/rank';
import { useAuraStore } from '@/store/auraStore';
import { ProgressBar, Text } from '@/ui/components';
import { opacity, radius, rankGradient, shadow, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { GradientBox } from './GradientBox';
import { RankEmblem } from './RankEmblem';

/** The deep blue hero of the Routine screen. Opens the Rank screen. */
export function RankCard() {
  const router = useRouter();
  const { colors } = useTheme();
  const { total, rank } = useAuraStore((store) => store.state);
  const announcement = useAuraStore((store) => store.announcement);
  const progress = rankProgress(total, rank);
  const line = announcement ?? toNextText(progress);
  const spoken = `Rank ${progress.name}, ${formatAura(total)} Aura, ${line}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint="Opens the Rank screen"
      onPress={() => router.push('/rank')}
      style={({ pressed }) => [
        styles.card,
        shadow.hero,
        { backgroundColor: colors.deep },
        pressed && { opacity: opacity.pressed },
      ]}
    >
      <GradientBox angle={rankGradient.angle} from={rankGradient.from} to={rankGradient.to} style={styles.clip}>
        <View style={styles.content}>
          <RankEmblem rank={rank} size={size.emblem} animate />
          <View style={styles.details}>
            <View style={styles.names}>
              <Text variant="sectionHeading" color="onPrimary">
                {progress.name}
              </Text>
              <Text variant="secondary" color="onDeepMuted">{`${formatAura(total)} Aura`}</Text>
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
        </View>
      </GradientBox>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large },
  clip: { borderRadius: radius.large },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  details: { flex: 1, gap: spacing.sm },
  names: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.sm },
});
