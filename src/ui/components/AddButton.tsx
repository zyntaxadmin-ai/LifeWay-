import { Pressable, StyleSheet } from 'react-native';

import { radius, shadow, size } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';

type AddButtonProps = { accessibilityLabel: string; onPress: () => void };

export function AddButton({ accessibilityLabel, onPress }: AddButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.square,
        shadow.card,
        { backgroundColor: pressed ? colors.primaryPressed : colors.primary },
      ]}
    >
      <Icon name="plus" color="onPrimary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  square: {
    width: size.addButton,
    height: size.addButton,
    borderRadius: radius.addButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
