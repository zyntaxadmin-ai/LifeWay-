import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { opacity, radius, shadow, size, spacing } from '../theme';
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
        <View
          accessibilityViewIsModal
          style={[styles.box, shadow.card, { backgroundColor: colors.surface }]}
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
                variant={action.quiet ? 'outline' : 'text'}
                label={action.label}
                disabled={action.disabled}
                onPress={action.onPress}
              />
            ))}
          </View>
        </View>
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
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm, paddingTop: spacing.xs },
});
