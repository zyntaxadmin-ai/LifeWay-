import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line } from 'react-native-svg';

import { easing, motion, size as sizes } from '../theme';
import { useTheme } from '../useTheme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type RingProps = {
  /** 0 to 1 */
  progress: number;
  size?: number;
  stroke?: number;
  /** Small marks around the ring that light up as it fills. */
  ticks?: number;
  /** For a ring on a deep blue surface. */
  onDeep?: boolean;
  /** Overrides the arc color, such as the warm Aura accent. */
  color?: string;
  accessibilityLabel: string;
  children?: ReactNode;
};

/**
 * A ring that sweeps to its value, with an optional dial of tick marks around
 * it, after the "radial progress" pattern on 21st.dev.
 */
export function Ring({
  progress,
  size = sizes.ring,
  stroke = sizes.ringStroke,
  ticks = 0,
  onDeep,
  color,
  accessibilityLabel,
  children,
}: RingProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, progress));
  const center = size / 2;
  const tickRoom = ticks > 0 ? 12 : 0;
  const r = (size - stroke) / 2 - tickRoom;
  const circumference = 2 * Math.PI * r;
  const filled = useSharedValue(reduceMotion ? clamped : 0);

  useEffect(() => {
    filled.value = reduceMotion
      ? clamped
      : withTiming(clamped, { duration: motion.progress, easing: Easing.bezier(...easing.out) });
  }, [clamped, reduceMotion, filled]);

  const arc = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - filled.value),
    // A round cap on an empty arc would still paint a dot.
    opacity: filled.value > 0.001 ? 1 : 0,
  }));

  const accent = color ?? (onDeep ? colors.onPrimary : colors.primary);
  const track = onDeep ? colors.deepTrack : colors.divider;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size}>
        {Array.from({ length: ticks }, (_, index) => {
          const angle = (index / ticks) * Math.PI * 2 - Math.PI / 2;
          const outer = center - 1;
          const inner = outer - (index % 5 === 0 ? 6 : 3);
          const lit = index / ticks < clamped;
          return (
            <Line
              key={index}
              x1={center + Math.cos(angle) * inner}
              y1={center + Math.sin(angle) * inner}
              x2={center + Math.cos(angle) * outer}
              y2={center + Math.sin(angle) * outer}
              stroke={lit ? accent : track}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          );
        })}
        <Circle cx={center} cy={center} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <AnimatedCircle
          animatedProps={arc}
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke={accent}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={[circumference, circumference]}
          rotation={-90}
          origin={`${center}, ${center}`}
        />
      </Svg>
      <View pointerEvents="none" style={styles.middle}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
});
