import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

import { icons, type IconName } from '../icons';
import { opacity, radius, rankGradient, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';

export type TabItem = {
  key: string;
  label: string;
  icon: IconName;
  active: boolean;
  onPress: () => void;
};

type FloatingTabBarProps = {
  items: readonly TabItem[];
  /** The round button in the notch. Without it the bar has no notch. */
  centerAction?: { label: string; onPress: () => void };
  /** How many tabs sit left of the notch. */
  split?: number;
};

const BAR_MAX_WIDTH = 360;
// Free space around the middle, where the button floats.
const NOTCH_HALF = 44;
const BUTTON_RISE = 4;
// The notch is a circle a little larger than the button, joined to the top edge by curves.
const NOTCH_RADIUS = size.addButton / 2 + 10;
const NOTCH_SIDE = 34;
const SPARKS = 6;
const SPARK = 4;
// Room around the bar for its soft shadow, which an Svg would otherwise clip.
const SHADOW_PAD = 16;

/** The white bar with a round notch cut into the top edge. */
function barPath(width: number, height: number, corner: number, notch: boolean): string {
  const r = corner;
  if (!notch) {
    return `M${r},0 L${width - r},0 A${r},${r} 0 0 1 ${width},${r} L${width},${height - r} A${r},${r} 0 0 1 ${width - r},${height} L${r},${height} A${r},${r} 0 0 1 0,${height - r} L0,${r} A${r},${r} 0 0 1 ${r},0 Z`;
  }
  const cx = width / 2;
  const centerY = -BUTTON_RISE;
  const y = centerY + Math.sqrt(NOTCH_RADIUS ** 2 - NOTCH_SIDE ** 2);
  return (
    `M${r},0 L${cx - 52},0 C${cx - 42},0 ${cx - 39},${y * 0.3} ${cx - NOTCH_SIDE},${y} ` +
    `A${NOTCH_RADIUS},${NOTCH_RADIUS} 0 0 0 ${cx + NOTCH_SIDE},${y} ` +
    `C${cx + 39},${y * 0.3} ${cx + 42},0 ${cx + 52},0 ` +
    `L${width - r},0 A${r},${r} 0 0 1 ${width},${r} L${width},${height - r} A${r},${r} 0 0 1 ${width - r},${height} ` +
    `L${r},${height} A${r},${r} 0 0 1 0,${height - r} L0,${r} A${r},${r} 0 0 1 ${r},0 Z`
  );
}

type SparkProps = { index: number; burst: SharedValue<number> };

/** One small dot thrown out of an icon that was just chosen. */
function Spark({ index, burst }: SparkProps) {
  const { colors } = useTheme();
  const angle = (index / SPARKS) * Math.PI * 2 - Math.PI / 2;
  const style = useAnimatedStyle(() => {
    const distance = 10 + burst.value * 12;
    return {
      opacity: burst.value === 0 ? 0 : 1 - burst.value,
      transform: [
        { translateX: Math.cos(angle) * distance },
        { translateY: Math.sin(angle) * distance },
        { scale: 1 - burst.value * 0.5 },
      ],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.spark, { backgroundColor: colors.primary }, style]} />;
}

function TabButton({ item }: { item: TabItem }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const active = useSharedValue(item.active ? 1 : 0);
  const pop = useSharedValue(1);
  const burst = useSharedValue(0);
  const first = useRef(true);

  useEffect(() => {
    // The first render only sets the starting state.
    const animate = !first.current && !reduceMotion;
    first.current = false;
    cancelAnimation(burst);
    if (!animate) {
      active.value = item.active ? 1 : 0;
      pop.value = 1;
      burst.value = 0;
      return;
    }
    if (item.active) {
      active.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
      pop.value = withSequence(withTiming(0.55, { duration: 90 }), withSpring(1, { damping: 8, stiffness: 220 }));
      burst.value = 0.001;
      burst.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) });
    } else {
      active.value = withTiming(0, { duration: 180 });
      pop.value = 1;
    }
  }, [item.active, reduceMotion, active, pop, burst]);

  const halo = useAnimatedStyle(() => ({
    opacity: active.value,
    transform: [{ scale: 0.5 + active.value * 0.5 }],
  }));
  const chosenIcon = useAnimatedStyle(() => ({
    opacity: active.value,
    transform: [{ scale: pop.value }],
  }));
  const plainIcon = useAnimatedStyle(() => ({ opacity: 1 - active.value }));

  const Glyph = icons[item.icon];
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: item.active }}
      onPress={item.onPress}
      style={({ pressed }) => [styles.tab, pressed && { opacity: opacity.pressed }]}
    >
      <Animated.View style={[styles.halo, { backgroundColor: colors.primaryTint }, halo]} />
      <Animated.View style={plainIcon}>
        <Icon name={item.icon} color="textSecondary" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.center, chosenIcon]}>
        <Glyph size={size.icon} strokeWidth={2.2} color={colors.primaryText} />
      </Animated.View>
      {Array.from({ length: SPARKS }, (_, index) => (
        <Spark key={index} index={index} burst={burst} />
      ))}
    </Pressable>
  );
}

function CenterButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const press = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  return (
    <Animated.View style={[styles.center, styles.button, { shadowColor: colors.primary }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        onPressIn={() => {
          if (!reduceMotion) press.value = withTiming(0.92, { duration: 90 });
        }}
        onPressOut={() => {
          if (!reduceMotion) press.value = withSpring(1, { damping: 10, stiffness: 260 });
        }}
        style={styles.fill}
      >
        <Svg width={size.addButton} height={size.addButton} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="center-button" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={rankGradient.from} />
              <Stop offset="1" stopColor={colors.primary} />
            </LinearGradient>
          </Defs>
          <Circle cx={size.addButton / 2} cy={size.addButton / 2} r={size.addButton / 2} fill="url(#center-button)" />
        </Svg>
        <Icon name="plus" color="onPrimary" />
      </Pressable>
    </Animated.View>
  );
}

/**
 * The tab bar: a white bar floating at the bottom with a notch in the middle for
 * a round button. Choosing a tab fills its icon, pops it and throws a few dots.
 */
export function FloatingTabBar({ items, centerAction, split }: FloatingTabBarProps) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const width = Math.min(BAR_MAX_WIDTH, screen - size.tabBarMargin * 2);
  const height = size.tabBar;
  const notch = centerAction !== undefined;
  const left = notch ? items.slice(0, split ?? Math.ceil(items.length / 2)) : items;
  const right = notch ? items.slice(left.length) : [];
  const d = barPath(width, height, radius.tabBar, notch);
  const shadowOpacity = isDark ? 0.18 : 0.025;

  return (
    <View
      accessibilityRole="tablist"
      pointerEvents="box-none"
      style={[styles.bar, { width, height, left: (screen - width) / 2, bottom: insets.bottom + size.tabBarMargin }]}
    >
      <Svg
        width={width + SHADOW_PAD * 2}
        height={height + SHADOW_PAD * 2}
        style={styles.background}
        pointerEvents="none"
      >
        <G x={SHADOW_PAD} y={SHADOW_PAD}>
          {[18, 12, 6].map((stroke) => (
            <Path
              key={stroke}
              d={d}
              fill="none"
              stroke={isDark ? '#000000' : '#1B2A4A'}
              strokeOpacity={shadowOpacity}
              strokeWidth={stroke}
              transform="translate(0 4)"
            />
          ))}
          <Path d={d} fill={colors.surface} />
        </G>
      </Svg>
      <View style={styles.row} pointerEvents="box-none">
        <View style={styles.group}>
          {left.map((item) => (
            <TabButton key={item.key} item={item} />
          ))}
        </View>
        {notch ? <View style={{ width: NOTCH_HALF * 2 }} /> : null}
        <View style={styles.group}>
          {right.map((item) => (
            <TabButton key={item.key} item={item} />
          ))}
        </View>
      </View>
      {centerAction ? (
        <View
          pointerEvents="box-none"
          style={[styles.buttonSlot, { left: width / 2 - size.addButton / 2, top: -BUTTON_RISE - size.addButton / 2 }]}
        >
          <CenterButton label={centerAction.label} onPress={centerAction.onPress} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute' },
  background: { position: 'absolute', left: -SHADOW_PAD, top: -SHADOW_PAD },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  group: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: spacing.xs },
  tab: { flex: 1, height: size.tabBar, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 40, height: 40, borderRadius: radius.pill },
  spark: { position: 'absolute', width: SPARK, height: SPARK, borderRadius: radius.pill },
  buttonSlot: { position: 'absolute', width: size.addButton, height: size.addButton },
  button: {
    width: size.addButton,
    height: size.addButton,
    borderRadius: radius.pill,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, overflow: 'hidden' },
});
