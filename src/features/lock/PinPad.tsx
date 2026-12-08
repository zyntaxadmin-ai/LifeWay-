import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { PIN_LENGTH, typeDigit } from '@/domain/lock';
import { Icon, Press, Text } from '@/ui/components';
import { gap, motion, opacity, radius, shadow, size, spacing, spring } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

function Dot({ filled }: { filled: boolean }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(filled ? 1 : 0);
  useEffect(() => {
    const target = filled ? 1 : 0;
    // A typed digit lands with a small pop; a deleted one just goes.
    shown.value = reduceMotion
      ? target
      : filled
        ? withSpring(1, spring.pop)
        : withTiming(0, { duration: motion.fade });
  }, [filled, reduceMotion, shown]);
  const fill = useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.value),
    transform: [{ scale: reduceMotion ? 1 : 0.4 + shown.value * 0.6 }],
  }));
  return (
    <View style={[styles.dot, { borderColor: filled ? colors.primary : colors.control }]}>
      <Animated.View style={[styles.dotFill, { backgroundColor: colors.primary }, fill]} />
    </View>
  );
}

/** Four plain dots, one for each digit typed. */
export function PinDots({ length, wrong = 0 }: { length: number; wrong?: number }) {
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(0);
  // The dots shake their head each time a PIN is refused.
  useEffect(() => {
    if (wrong === 0 || reduceMotion) return;
    const step = (to: number) => withTiming(to, { duration: 55 });
    x.value = withSequence(step(-12), step(10), step(-7), step(4), step(0));
  }, [wrong, reduceMotion, x]);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Animated.View
      accessible
      accessibilityLabel={`${length} of ${PIN_LENGTH} digits entered`}
      accessibilityLiveRegion="polite"
      style={[styles.dots, shake]}
    >
      {Array.from({ length: PIN_LENGTH }, (_, index) => (
        <Dot key={index} filled={index < length} />
      ))}
    </Animated.View>
  );
}

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'delete'],
] as const;

type PinPadProps = {
  value: string;
  onChange: (value: string) => void;
  /** Called once with the full PIN, when the last digit is typed. */
  onComplete: (pin: string) => void;
  disabled?: boolean;
};

export function PinPad({ value, onChange, onComplete, disabled }: PinPadProps) {
  const { colors } = useTheme();
  const press = (key: string) => {
    if (key === 'delete') {
      onChange(value.slice(0, -1));
      return;
    }
    const next = typeDigit(value, key);
    if (next === value) return;
    onChange(next);
    if (next.length === PIN_LENGTH) onComplete(next);
  };

  return (
    <View style={styles.pad}>
      {ROWS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((key, index) =>
            key === '' ? (
              <View key={index} style={styles.key} />
            ) : (
              <Press
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key === 'delete' ? 'Delete' : key}
                disabled={disabled}
                onPress={() => press(key)}
                scaleTo={0.9}
                style={[styles.key, disabled && { opacity: opacity.disabled }]}
              >
                <View style={[styles.face, key === 'delete' ? null : [shadow.card, { backgroundColor: colors.surface }]]}>
                  {key === 'delete' ? (
                    <Icon name="delete" color="textSecondary" />
                  ) : (
                    <Text variant="numberMedium">{key}</Text>
                  )}
                </View>
              </Press>
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md },
  dot: {
    width: size.pinDot,
    height: size.pinDot,
    borderRadius: radius.pill,
    borderWidth: size.outline,
    overflow: 'hidden',
  },
  dotFill: { flex: 1 },
  pad: { gap: gap.card },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  key: { width: '30%', minHeight: size.pinKey, alignItems: 'center', justifyContent: 'center' },
  face: {
    width: size.pinKey,
    height: size.pinKey,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
