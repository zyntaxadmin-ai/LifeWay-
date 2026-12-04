import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

type ListRowProps = {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function ListRow({ title, subtitle, left, right, onPress, accessibilityLabel }: ListRowProps) {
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

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, subtitle].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.backgroundAlt }]}
    >
      {content}
    </Pressable>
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
});
