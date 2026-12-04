import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { size, spacing } from '../theme';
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

export function LineChart({ values, accessibilityLabel, max, startLabel, endLabel }: LineChartProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const top = axisMax(values, max);
  const height = size.chartHeight;
  const inset = size.chartLine;
  const step = values.length > 1 ? (width - inset * 2) / (values.length - 1) : 0;

  const points = values.map((value, index) =>
    value === null
      ? null
      : { x: inset + index * step, y: height - inset - (value / top) * (height - inset * 2) },
  );

  let path = '';
  points.forEach((point, index) => {
    if (!point) return;
    path += `${points[index - 1] ? 'L' : 'M'}${point.x} ${point.y} `;
  });
  // A value with a gap on both sides has no segment, so it is drawn as a dot.
  const lonely = points.filter(
    (point, index) => point && !points[index - 1] && !points[index + 1],
  );

  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={styles.row}>
      <View style={styles.axis}>
        <Text variant="caption">{top}</Text>
        <Text variant="caption">0</Text>
      </View>
      <View style={styles.plot}>
        <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <Svg width={width} height={height}>
            {[0.5, height / 2, height - 0.5].map((y) => (
              <Line key={y} x1={0} x2={width} y1={y} y2={y} stroke={colors.divider} strokeWidth={size.hairline} />
            ))}
            {width > 0 && path ? (
              <Path
                d={path.trim()}
                fill="none"
                stroke={colors.primary}
                strokeWidth={size.chartLine}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null}
            {width > 0
              ? lonely.map((point) =>
                  point ? (
                    <Circle key={point.x} cx={point.x} cy={point.y} r={size.chartLine} fill={colors.primary} />
                  ) : null,
                )
              : null}
          </Svg>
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
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
});
