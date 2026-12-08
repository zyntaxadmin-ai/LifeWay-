import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Press } from './Press';
import { Text } from './Text';

type ListRowProps = {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** On a soft rounded fill, as in sheets. */
  boxed?: boolean;
};

export function ListRow({
  title,
  subtitle,
  left,
  right,
  onPress,
  accessibilityLabel,
  boxed,
}: ListRowProps) {
  const { colors } = useTheme();
  const content = (
    <>
      {left}
      <View style={styles.body}>
        <Text>{title}</Text>
        {subtitle ? <Text variant="secondary">{subtitle}</Text> : null}
      </View>
      {right}
    </>
  );

  const box = boxed ? [styles.boxed, { backgroundColor: colors.field }] : null;

  if (!onPress) {
    return <View style={[styles.row, box]}>{content}</View>;
  }

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, subtitle].filter(Boolean).join(', ')}
      onPress={onPress}
      scaleTo={0.98}
      style={[styles.row, box]}
    >
      {content}
    </Press>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: size.listRow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  body: { flex: 1 },
  boxed: { borderRadius: radius.field, paddingHorizontal: spacing.md - spacing.xs },
});
