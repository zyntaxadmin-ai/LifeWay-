import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { screenPadding, spacing } from '../theme';
import { useTheme } from '../useTheme';

type ScreenProps = {
  header?: ReactNode;
  /** Main actions pinned to the bottom, within thumb reach. */
  footer?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  /** Tab screens leave the bottom edge to the tab bar. */
  edges?: readonly Edge[];
};

export function Screen({
  header,
  footer,
  children,
  scroll = true,
  edges = ['top', 'left', 'right'],
}: ScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      {header}
      {scroll ? (
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, styles.content]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: screenPadding, paddingVertical: spacing.sm, gap: spacing.md },
  footer: { paddingHorizontal: screenPadding, paddingVertical: spacing.md, gap: spacing.sm },
});
