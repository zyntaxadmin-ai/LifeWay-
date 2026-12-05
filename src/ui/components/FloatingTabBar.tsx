import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconName } from '../icons';
import { opacity, radius, shadow, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';
import { Text } from './Text';

export type TabItem = {
  key: string;
  label: string;
  icon: IconName;
  active: boolean;
  onPress: () => void;
};

/**
 * The tab bar as a white pill at the bottom left. On narrow screens it gives up
 * width so the add button fits beside it.
 */
export function FloatingTabBar({ items }: { items: readonly TabItem[] }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const room = width - size.tabBarMargin * 2 - size.addButton - spacing.sm;

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        shadow.card,
        {
          width: Math.min(size.tabBarWidth, room),
          bottom: insets.bottom + size.tabBarMargin,
          backgroundColor: colors.surface,
        },
      ]}
    >
      {items.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="tab"
          accessibilityLabel={item.label}
          accessibilityState={{ selected: item.active }}
          onPress={item.onPress}
          style={({ pressed }) => [
            styles.tab,
            item.active && { backgroundColor: colors.primaryTint },
            pressed && { opacity: opacity.pressed },
          ]}
        >
          <Icon
            name={item.icon}
            size={size.iconSmall}
            color={item.active ? 'primary' : 'textSecondary'}
          />
          <Text
            variant="caption"
            weight={item.active ? 'semiBold' : 'medium'}
            color={item.active ? 'primary' : 'textSecondary'}
            numberOfLines={1}
            // The bar has a fixed height.
            maxFontSizeMultiplier={1.15}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: size.tabBarMargin,
    height: size.tabBar,
    flexDirection: 'row',
    gap: spacing.xs,
    padding: size.tabBarPadding,
    borderRadius: radius.tabBar,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tabBar - size.tabBarPadding,
  },
});
