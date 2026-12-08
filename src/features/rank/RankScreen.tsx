import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AURA_RULES } from '@/domain/aura';
import { formatAura, RANKS, rankProgress, toNextText } from '@/domain/rank';
import { useAuraStore } from '@/store/auraStore';
import { IconButton, Press, ProgressBar, Rise, RollingNumber, Text } from '@/ui/components';
import { opacity, radius, rankBackdrop, screenPadding, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { GradientBox } from './GradientBox';
import { RankEmblem } from './RankEmblem';

const COLUMNS = 5;
const LADDER_GAP = spacing.sm;

/** The ten emblems in two rows of five. Reached ranks are in full color, the rest are dimmed. */
function Ladder({ rank, selected, onSelect }: { rank: number; selected: number; onSelect: (index: number) => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.ladder}>
      {RANKS.map((entry, index) => {
        const reached = index <= rank;
        return (
          <Press
            key={entry.name}
            accessibilityRole="button"
            accessibilityLabel={`${entry.name}, ${reached ? 'reached' : 'not reached'}`}
            accessibilityState={{ selected: index === selected }}
            onPress={() => onSelect(index)}
            style={[styles.cell, index === selected && { backgroundColor: colors.deepRaised }]}
          >
            <View style={{ opacity: reached ? 1 : opacity.disabled }}>
              <RankEmblem rank={index} size={size.ladderEmblem} animate={index === rank} />
            </View>
          </Press>
        );
      })}
    </View>
  );
}

export function RankScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { total, rank } = useAuraStore((store) => store.state);
  const clearAnnouncement = useAuraStore((store) => store.clearAnnouncement);
  const [selected, setSelected] = useState(rank);

  // Opening the screen counts as seeing the rank up.
  useEffect(() => clearAnnouncement(), [clearAnnouncement]);
  useEffect(() => setSelected(rank), [rank]);

  const progress = rankProgress(total, rank);
  const shown = RANKS[selected] ?? RANKS[0]!;
  const reached = selected <= rank;
  const detail = selected === rank ? toNextText(progress) : reached ? 'Reached' : `Needs ${formatAura(shown.threshold)} Aura`;

  return (
    <GradientBox angle={180} from={rankBackdrop.from} to={rankBackdrop.to} style={styles.fill}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.back}>
            <IconButton onDeep icon="chevronLeft" accessibilityLabel="Back" onPress={() => router.back()} />
          </View>
          <Text variant="screenTitle" color="onPrimary" accessibilityRole="header">
            Rank
          </Text>
        </View>

        <Rise order={0} style={styles.hero}>
          <RankEmblem
            rank={selected}
            size={size.emblemLarge}
            animate={selected === rank}
            accessibilityLabel={`${shown.name} emblem`}
          />
          <View style={styles.heroText}>
            <Text variant="screenTitle" color="onPrimary">
              {shown.name}
            </Text>
            {selected === rank ? (
              <View accessible accessibilityLabel={`${formatAura(total)} Aura`} style={styles.aura}>
                <RollingNumber value={formatAura(total)} color="aura" />
                <Text color="onDeepMuted">Aura</Text>
              </View>
            ) : null}
            <Text variant="secondary" color="onDeepMuted">
              {detail}
            </Text>
          </View>
          {selected === rank ? (
            <View style={styles.bar}>
              <ProgressBar
                onDeep
                progress={progress.fraction}
                accessibilityLabel={progress.next ? `Progress to ${progress.next.name}` : 'Top rank'}
              />
            </View>
          ) : null}
        </Rise>

        <Rise order={1}>
          <Ladder rank={rank} selected={selected} onSelect={setSelected} />
        </Rise>

        <Rise order={2} style={[styles.rules, { backgroundColor: colors.deepRaised }]}>
          <Text variant="sectionHeading" color="onPrimary" accessibilityRole="header">
            How Aura changes
          </Text>
          {AURA_RULES.map((rule) => (
            <View key={rule.label} style={styles.rule}>
              <Text color="onDeepMuted" style={styles.ruleLabel}>
                {rule.label}
              </Text>
              <Text weight="semiBold" color="onPrimary">
                {rule.value}
              </Text>
            </View>
          ))}
          <Text variant="caption" color="onDeepMuted">
            A rank is lost only when Aura falls 50 below its threshold.
          </Text>
        </Rise>
      </ScrollView>
    </GradientBox>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: screenPadding, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  back: { marginLeft: -spacing.sm },
  hero: { alignItems: 'center', gap: spacing.md },
  heroText: { alignItems: 'center', gap: spacing.xs },
  aura: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  bar: { alignSelf: 'stretch' },
  ladder: { flexDirection: 'row', flexWrap: 'wrap', rowGap: LADDER_GAP },
  cell: {
    width: `${100 / COLUMNS}%`,
    flexGrow: 0,
    minHeight: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    borderRadius: radius.field,
  },
  
  rules: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.card },
  rule: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  ruleLabel: { flex: 1 },
});
