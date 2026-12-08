import { useEffect, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { opacity, radius, shadow, size, spacing, spring } from '../theme';
import { useTheme } from '../useTheme';
import { Button } from './Button';
import { Text } from './Text';

export type DialogAction = {
  label: string;
  onPress: () => void;
  /** Destructive choices are outlined with dark text, never red. */
  quiet?: boolean;
  disabled?: boolean;
};

type DialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  /** Content between the message and the actions, such as a text field. */
  children?: ReactNode;
  actions: readonly DialogAction[];
  /** Backdrop tap and Android back. */
  onClose: () => void;
};

export function Dialog({ visible, title, message, children, actions, onClose }: DialogProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.value = visible ? withSpring(1, spring.settle) : 0;
  }, [visible, shown]);

  // The box grows a little out of the dimmed screen while the modal fades in.
  const risen = useAnimatedStyle(() => ({
    transform: [{ scale: reduceMotion ? 1 : 0.94 + shown.value * 0.06 }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.center}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={[styles.backdrop, { backgroundColor: colors.backdrop }]}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[styles.box, shadow.card, { backgroundColor: colors.surface }, risen]}
        >
          <Text variant="sectionHeading" accessibilityRole="header">
            {title}
          </Text>
          {message ? <Text color="textSecondary">{message}</Text> : null}
          {children}
          <View style={styles.actions}>
            {actions.map((action) => (
              <Button
                key={action.label}
                variant={action.quiet ? 'outline' : 'tint'}
                label={action.label}
                disabled={action.disabled}
                onPress={action.onPress}
              />
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  backdrop: { ...StyleSheet.absoluteFill, opacity: opacity.backdrop },
  box: {
    width: '100%',
    maxWidth: size.dialogMaxWidth,
    borderRadius: radius.large,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    columnGap: spacing.sm,
    paddingTop: spacing.sm,
  },
});
