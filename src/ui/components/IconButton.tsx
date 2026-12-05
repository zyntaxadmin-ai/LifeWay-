import { Pressable, StyleSheet, View } from 'react-native';

import type { IconName } from '../icons';
import { opacity, radius, shadow, size, type ColorTokens } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';

type IconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  color?: keyof ColorTokens;
  disabled?: boolean;
  /** A white circle behind the icon, as in screen headers. */
  round?: boolean;
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color,
  disabled,
  round,
}: IconButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.target,
        pressed && { opacity: opacity.pressed },
        disabled && { opacity: opacity.disabled },
      ]}
    >
      <View style={round ? [styles.circle, shadow.card, { backgroundColor: colors.surface }] : null}>
        <Icon name={icon} color={color} size={round ? size.iconSmall : size.icon} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    width: size.touchTarget,
    height: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: size.button,
    height: size.button,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
