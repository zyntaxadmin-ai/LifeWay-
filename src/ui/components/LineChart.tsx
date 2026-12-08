import { useEffect, useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { easing, motion, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { axisMax } from './chartScale';
import { Text } from './Text';

type LineChartProps = {
  /** null leaves a gap in the line. */
  values: readonly (number | null)[];
  accessibilityLabel: string;
  max?: number;
  startLabel?: string;
  endLabel?: string;
};

type Point = { x: number; y: number };

const END_DOT = 4;

/** Unbroken stretches of the line. */
function runs(points: readonly (Point | null)[]): Point[][] {
  const out: Point[][] = [];
  points.forEach((point, index) => {
    if (!point) return;
    if (!points[index - 1]) out.push([]);
    out[out.length - 1]?.push(point);
  });
  return out;
}

const trace = (run: readonly Point[]) => run.map((point, i) => `${i ? 'L' : 'M'}${point.x} ${point.y}`).join(' ');

export function LineChart({ values, accessibilityLabel, max, startLabel, endLabel }: LineChartProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const gradient = `area${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [width, setWidth] = useState(0);
  const top = axisMax(values, max);
  const height = size.chartHeight;
  const inset = END_DOT + 1;
  const step = values.length > 1 ? (width - inset * 2) / (values.length - 1) : 0;

  const points = values.map((value, index) =>
    value === null
      ? null
      : { x: inset + index * step, y: height - inset - (value / top) * (height - inset * 2) },
  );
  const stretches = width > 0 ? runs(points) : [];
  const line = stretches
    .filter((run) => run.length > 1)
    .map(trace)
    .join(' ');
  const area = stretches
    .filter((run) => run.length > 1)
    .map((run) => `${trace(run)} L${run[run.length - 1]!.x} ${height} L${run[0]!.x} ${height} Z`)
    .join(' ');
  // A value with a gap on both sides has no segment, so it is drawn as a dot.
  const lonely = stretches.filter((run) => run.length === 1).map((run) => run[0]!);
  const end = stretches.length > 0 ? stretches[stretches.length - 1]!.slice(-1)[0] : undefined;

  const drawn = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (width === 0) return;
    if (reduceMotion) {
      drawn.value = 1;
      return;
    }
    drawn.value = 0;
    drawn.value = withTiming(1, { duration: motion.progress, easing: Easing.bezier(...easing.inOut) });
  }, [line, width, reduceMotion, drawn]);

  // The line is wiped in from the left by moving a window and its content in
  // opposite directions, so only transforms change.
  const window = useAnimatedStyle(() => ({ transform: [{ translateX: (drawn.value - 1) * width }] }), [width]);
  const content = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - drawn.value) * width }] }), [width]);

  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={styles.row}>
      <View style={styles.axis}>
        <Text variant="caption">{top}</Text>
        <Text variant="caption">0</Text>
      </View>
      <View style={styles.plot}>
        <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ height }}>
          <Svg width={width} height={height}>
            {[0.5, height / 2, height - 0.5].map((y) => (
              <Line key={y} x1={0} x2={width} y1={y} y2={y} stroke={colors.divider} strokeWidth={size.hairline} />
            ))}
          </Svg>
          <View style={styles.clip}>
            <Animated.View style={[styles.clip, window]}>
              <Animated.View style={content}>
                <Svg width={width} height={height}>
                  <Defs>
                    <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={colors.primary} stopOpacity={0.22} />
                      <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
                    </LinearGradient>
                  </Defs>
                  {area ? <Path d={area} fill={`url(#${gradient})`} /> : null}
                  {line ? (
                    <Path
                      d={line}
                      fill="none"
                      stroke={colors.primary}
                      strokeWidth={size.chartLine + 0.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  ) : null}
                  {lonely.map((point) => (
                    <Circle key={point.x} cx={point.x} cy={point.y} r={size.chartLine} fill={colors.primary} />
                  ))}
                  {end ? (
                    <Circle cx={end.x} cy={end.y} r={END_DOT} fill={colors.primary} stroke={colors.surface} strokeWidth={2} />
                  ) : null}
                </Svg>
              </Animated.View>
            </Animated.View>
          </View>
        </View>
        {startLabel || endLabel ? (
          <View style={styles.labels}>
            <Text variant="caption">{startLabel}</Text>
            <Text variant="caption">{endLabel}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  axis: { minWidth: size.chartAxisWidth, height: size.chartHeight, justifyContent: 'space-between' },
  plot: { flex: 1 },
  clip: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
});
