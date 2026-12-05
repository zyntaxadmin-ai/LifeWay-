import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { gap, screenPadding, size, spacing, tabBarClearance } from '../theme';
import { useTheme } from '../useTheme';

type ScreenProps = {
  header?: ReactNode;
  /** Actions pinned to the bottom, within thumb reach. */
  footer?: ReactNode;
  /** The add button, at the bottom right beside the tab bar. */
  floating?: ReactNode;
  children: ReactNode;
  /** `none` is for a child that scrolls itself, such as a list. */
  scroll?: boolean | 'none';
  /** A tab screen runs under the floating tab bar and leaves room for it. */
  tabbed?: boolean;
};

export function Screen({ header, footer, floating, children, scroll = true, tabbed }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const edges: readonly Edge[] = tabbed ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom'];
  const clearance = tabbed ? { paddingBottom: tabBarClearance + insets.bottom } : null;

  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      {header}
      {scroll === 'none' ? (
        <View style={styles.fill}>{children}</View>
      ) : scroll ? (
        <ScrollView
          style={styles.fill}
          contentContainerStyle={[styles.content, clearance]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, styles.content, clearance]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
      {floating ? (
        <View style={[styles.floating, { bottom: insets.bottom + size.tabBarMargin }]}>
          {floating}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: screenPadding, paddingVertical: spacing.sm, gap: gap.card },
  // Centred on the height of the tab bar.
  floating: {
    position: 'absolute',
    right: size.tabBarMargin,
    height: size.tabBar,
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: gap.card,
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.md,
  },
});
