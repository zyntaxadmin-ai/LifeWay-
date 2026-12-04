import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

type RingProps = {
  value: number;
  goal: number;
  caption: string;
};

export function Ring({ value, goal, caption }: RingProps) {
  const { colors } = useTheme();
  const center = size.ring / 2;
  const r = (size.ring - size.ringStroke) / 2;
  const circumference = 2 * Math.PI * r;
  const progress = goal > 0 ? Math.min(1, Math.max(0, value / goal)) : 0;

  return (
    <View accessible accessibilityLabel={caption} style={styles.wrap}>
      <Svg width={size.ring} height={size.ring}>
        <Circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke={colors.divider}
          strokeWidth={size.ringStroke}
        />
        {progress > 0 ? (
          <Circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke={colors.primary}
            strokeWidth={size.ringStroke}
            strokeDasharray={[circumference * progress, circumference]}
            rotation={-90}
            origin={`${center}, ${center}`}
          />
        ) : null}
      </Svg>
      <Text variant="caption">{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'flex-start', gap: spacing.sm },
});
