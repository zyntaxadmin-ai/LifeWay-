import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { axisMax } from './chartScale';
import { Text } from './Text';

type BarChartProps = {
  data: readonly { label: string; value: number }[];
  accessibilityLabel: string;
  /** Show every nth label so long ranges stay readable. */
  labelEvery?: number;
};

export function BarChart({ data, accessibilityLabel, labelEvery = 1 }: BarChartProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const max = axisMax(data.map((item) => item.value));
  const slot = data.length > 0 ? width / data.length : 0;
  const barWidth = slot * size.chartBarRatio;
  const height = size.chartHeight;

  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={styles.row}>
      <View style={styles.axis}>
        <Text variant="caption">{max}</Text>
        <Text variant="caption">0</Text>
      </View>
      <View style={styles.plot}>
        <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <Svg width={width} height={height}>
            {[0.5, height - 0.5].map((y) => (
              <Line key={y} x1={0} x2={width} y1={y} y2={y} stroke={colors.divider} strokeWidth={size.hairline} />
            ))}
            {data.map((item, index) => {
              const barHeight = (item.value / max) * height;
              return barHeight > 0 ? (
                <Rect
                  key={index}
                  x={index * slot + (slot - barWidth) / 2}
                  y={height - barHeight}
                  width={barWidth}
                  height={barHeight}
                  rx={radius.bar}
                  fill={colors.primary}
                />
              ) : null;
            })}
          </Svg>
        </View>
        <View style={styles.labels}>
          {/* Holds the row open at any font size; the labels over it are placed by bar. */}
          <Text variant="caption"> </Text>
          {width > 0
            ? data.map((item, index) => {
                if ((data.length - 1 - index) % labelEvery !== 0) return null;
                const labelWidth = Math.min(width, slot * labelEvery);
                const centered = index * slot + slot / 2 - labelWidth / 2;
                const left = Math.max(0, Math.min(centered, width - labelWidth));
                const align = centered < 0 ? 'left' : centered > left ? 'right' : 'center';
                return (
                  <Text
                    key={index}
                    variant="caption"
                    numberOfLines={1}
                    style={[styles.label, { left, width: labelWidth, textAlign: align }]}
                  >
                    {item.label}
                  </Text>
                );
              })
            : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  axis: { minWidth: size.chartAxisWidth, height: size.chartHeight, justifyContent: 'space-between' },
  plot: { flex: 1 },
  labels: { marginTop: spacing.xs },
  label: { position: 'absolute', top: 0 },
});
