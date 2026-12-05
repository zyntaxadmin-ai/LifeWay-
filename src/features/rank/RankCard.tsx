import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { ProgressBar, Text } from '@/ui/components';
import { radius, rankGradient, shadow, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { PLACEHOLDER_RANK } from './placeholder';
import { WarriorEmblem } from './WarriorEmblem';

/** The ends of a CSS gradient line at an angle across a box. */
function gradientLine(angle: number, width: number, height: number) {
  const radians = (angle * Math.PI) / 180;
  const x = Math.sin(radians);
  const y = -Math.cos(radians);
  const half = (Math.abs(width * x) + Math.abs(height * y)) / 2;
  return {
    x1: width / 2 - x * half,
    y1: height / 2 - y * half,
    x2: width / 2 + x * half,
    y2: height / 2 + y * half,
  };
}

/** The deep blue hero of the Routine screen. */
export function RankCard() {
  const { colors } = useTheme();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const { name, aura, next } = PLACEHOLDER_RANK;
  const remaining = `${next.threshold - aura} to ${next.name}`;

  return (
    <View style={[styles.card, shadow.hero, { backgroundColor: colors.deep }]}>
      <View
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setBox({ width, height });
        }}
        style={styles.clip}
      >
        {box.width > 0 ? (
          <Svg width={box.width} height={box.height} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient
                id="rank"
                gradientUnits="userSpaceOnUse"
                {...gradientLine(rankGradient.angle, box.width, box.height)}
              >
                <Stop offset="0" stopColor={rankGradient.from} />
                <Stop offset="1" stopColor={rankGradient.to} />
              </LinearGradient>
            </Defs>
            <Rect width={box.width} height={box.height} fill="url(#rank)" />
          </Svg>
        ) : null}
        <View style={styles.content}>
          <WarriorEmblem />
          <View style={styles.details}>
            <View
              accessible
              accessibilityLabel={`Rank ${name}, ${aura} Aura, ${remaining}`}
              style={styles.names}
            >
              <Text variant="sectionHeading" color="onPrimary">
                {name}
              </Text>
              <Text variant="secondary" color="onDeepMuted">{`${aura} Aura`}</Text>
            </View>
            <ProgressBar
              onDeep
              progress={aura / next.threshold}
              accessibilityLabel={`Progress to ${next.name}`}
            />
            <Text variant="caption" color="onDeepMuted">
              {remaining}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large },
  clip: { borderRadius: radius.large, overflow: 'hidden' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  details: { flex: 1, gap: spacing.sm },
  names: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.sm },
});
