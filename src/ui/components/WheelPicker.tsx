import { memo, useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { radius } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

const ITEM_HEIGHT = 44;
const VISIBLE_ROWS = 5;
const HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS;
const PAD = ITEM_HEIGHT * Math.floor(VISIBLE_ROWS / 2);

export type WheelOption = { value: number; label: string; accessibilityLabel: string };

type WheelPickerProps = {
  options: readonly WheelOption[];
  value: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
  width?: number;
};

type ItemProps = {
  option: WheelOption;
  index: number;
  scrollY: SharedValue<number>;
  reduceMotion: boolean;
  onPress: (index: number) => void;
};

/** One row. The rows near the middle are large and solid; the far ones lean away and fade. */
const Item = memo(function Item({ option, index, scrollY, reduceMotion, onPress }: ItemProps) {
  const style = useAnimatedStyle(() => {
    const distance = (index * ITEM_HEIGHT - scrollY.value) / ITEM_HEIGHT;
    return {
      opacity: interpolate(Math.abs(distance), [0, 1, 2, 3], [1, 0.55, 0.25, 0.1], 'clamp'),
      transform: reduceMotion
        ? []
        : [
            { perspective: 400 },
            { rotateX: `${interpolate(distance, [-2, 0, 2], [-45, 0, 45], 'clamp')}deg` },
            { scale: interpolate(Math.abs(distance), [0, 2], [1, 0.82], 'clamp') },
          ],
    };
  });

  return (
    <Pressable
      accessibilityRole="adjustable"
      accessibilityLabel={option.accessibilityLabel}
      onPress={() => onPress(index)}
      style={styles.item}
    >
      <Animated.View style={style}>
        <Text variant="numberMedium">{option.label}</Text>
      </Animated.View>
    </Pressable>
  );
});

/**
 * A drum of values that snaps to one row. Scroll or tap to choose; the row in
 * the highlighted band is the value.
 */
export function WheelPicker({ options, value, onChange, accessibilityLabel, width = 84 }: WheelPickerProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const ref = useRef<Animated.ScrollView>(null);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));
  const scrollY = useSharedValue(selected * ITEM_HEIGHT);
  const lastIndex = useRef(selected);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  // Follow the value when it changes from outside, such as the AM/PM switch.
  useEffect(() => {
    if (selected !== lastIndex.current) {
      lastIndex.current = selected;
      ref.current?.scrollTo({ y: selected * ITEM_HEIGHT, animated: true });
    }
  }, [selected]);

  const settle = useCallback(
    (offset: number) => {
      const index = Math.min(options.length - 1, Math.max(0, Math.round(offset / ITEM_HEIGHT)));
      lastIndex.current = index;
      const chosen = options[index];
      if (chosen) onChange(chosen.value);
    },
    [onChange, options],
  );

  const press = useCallback((index: number) => {
    ref.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: true });
  }, []);

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      style={[styles.wheel, { width }]}
    >
      <View pointerEvents="none" style={[styles.band, { backgroundColor: colors.primaryTint }]} />
      <Animated.ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={onScroll}
        contentOffset={{ x: 0, y: selected * ITEM_HEIGHT }}
        onMomentumScrollEnd={(event) => settle(event.nativeEvent.contentOffset.y)}
        onScrollEndDrag={(event) => {
          // A slow drag may end without momentum.
          if (Math.abs(event.nativeEvent.velocity?.y ?? 0) < 0.05) settle(event.nativeEvent.contentOffset.y);
        }}
        contentContainerStyle={{ paddingVertical: PAD }}
      >
        {options.map((option, index) => (
          <Item
            key={option.value}
            option={option}
            index={index}
            scrollY={scrollY}
            reduceMotion={reduceMotion}
            onPress={press}
          />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wheel: { height: HEIGHT, overflow: 'hidden' },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: PAD,
    height: ITEM_HEIGHT,
    borderRadius: radius.field,
  },
  item: { height: ITEM_HEIGHT, alignItems: 'center', justifyContent: 'center' },
});
