import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { icons, type IconName } from '../icons';
import { motion, radius, shadow, size, spacing, spring } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';
import { Press } from './Press';
import { Text } from './Text';

export type TabItem = {
  key: string;
  label: string;
  icon: IconName;
  active: boolean;
  onPress: () => void;
};

type FloatingTabBarProps = {
  items: readonly TabItem[];
  /** The round button beside the bar. Left out, the bar takes the whole width. */
  action?: { label: string; onPress: () => void };
};

const PILL_HEIGHT = size.tabBar - size.tabBarPadding * 2;

function TabButton({ item }: { item: TabItem }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const lift = useSharedValue(1);

  useEffect(() => {
    // A small hop answers the choice.
    if (item.active && !reduceMotion) {
      lift.value = withSequence(withTiming(0.8, { duration: motion.press }), withSpring(1, spring.pop));
    }
  }, [item.active, reduceMotion, lift]);

  const hop = useAnimatedStyle(() => ({ transform: [{ scale: lift.value }] }));
  const Glyph = icons[item.icon];

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: item.active }}
      onPress={item.onPress}
      style={styles.tab}
    >
      <Animated.View style={hop}>
        <Glyph
          size={size.iconSmall + 2}
          strokeWidth={item.active ? 2.3 : 1.7}
          color={item.active ? colors.primaryText : colors.textSecondary}
        />
      </Animated.View>
      <Text
        variant="caption"
        weight={item.active ? 'semiBold' : 'medium'}
        color={item.active ? 'primary' : 'textSecondary'}
        numberOfLines={1}
        // The bar has a fixed height, so its labels grow only a little.
        maxFontSizeMultiplier={1.1}
        style={styles.label}
      >
        {item.label}
      </Text>
    </Pressable>
  );
}

/**
 * A floating dock with a labelled tab each. The tinted pill glides to the chosen
 * tab, after the sliding tab indicators on 21st.dev. Adding sits beside it.
 */
export function FloatingTabBar({ items, action }: FloatingTabBarProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const [dockWidth, setDockWidth] = useState(0);
  const [placed, setPlaced] = useState(false);
  const index = items.findIndex((item) => item.active);
  const slot = dockWidth > 0 && items.length > 0 ? (dockWidth - size.tabBarPadding * 2) / items.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    if (slot === 0 || index < 0) return;
    x.value = !placed || reduceMotion ? index * slot : withSpring(index * slot, spring.settle);
    if (!placed) setPlaced(true);
  }, [index, slot, reduceMotion, placed, x]);

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const width = Math.min(size.tabBarMaxWidth, screen - size.tabBarMargin * 2);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.bar, { width, left: (screen - width) / 2, bottom: insets.bottom + size.tabBarMargin }]}
    >
      <View
        accessibilityRole="tablist"
        onLayout={(event) => setDockWidth(event.nativeEvent.layout.width)}
        style={[styles.dock, shadow.dock, { backgroundColor: colors.surface }]}
      >
        {slot > 0 && index >= 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.pill, { width: slot, backgroundColor: colors.primaryTint }, pill]}
          />
        ) : null}
        {items.map((item) => (
          <TabButton key={item.key} item={item} />
        ))}
      </View>
      {action ? (
        <Press
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          scaleTo={0.9}
          style={[styles.action, shadow.action, { backgroundColor: colors.primary }]}
        >
          <Icon name="plus" color="onPrimary" />
        </Press>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dock: {
    flex: 1,
    height: size.tabBar,
    flexDirection: 'row',
    padding: size.tabBarPadding,
    borderRadius: radius.tabBar,
  },
  pill: {
    position: 'absolute',
    top: size.tabBarPadding,
    left: size.tabBarPadding,
    height: PILL_HEIGHT,
    borderRadius: radius.tabBar - size.tabBarPadding,
  },
  tab: { flex: 1, height: PILL_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, lineHeight: 14 },
  action: {
    width: size.addButton,
    height: size.addButton,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
