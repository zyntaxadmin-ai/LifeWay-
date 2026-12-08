import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { gap, screenPadding, spacing, tabBarClearance } from '../theme';
import { useTheme } from '../useTheme';

type ScreenProps = {
  header?: ReactNode;
  /** The deep head of a tab screen. It scrolls with the content. */
  canopy?: ReactNode;
  /** Keeps the status bar deep blue for a canopy that is drawn by the child itself. */
  deepTop?: boolean;
  /** Actions pinned to the bottom, within thumb reach. */
  footer?: ReactNode;
  children: ReactNode;
  /** `none` is for a child that scrolls itself, such as a list. */
  scroll?: boolean | 'none';
  /** A tab screen runs under the floating tab bar and leaves room for it. */
  tabbed?: boolean;
};

/** Light status bar icons while a screen with a deep head is in view. */
function LightStatusBar() {
  return useIsFocused() ? <StatusBar style="light" /> : null;
}

export function Screen({ header, canopy, deepTop, footer, children, scroll = true, tabbed }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const deep = !!canopy || !!deepTop;
  const edges: Edge[] = ['left', 'right'];
  if (!deep) edges.push('top');
  if (!tabbed) edges.push('bottom');
  const clearance = tabbed ? { paddingBottom: tabBarClearance + insets.bottom } : null;

  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      {deep ? (
        <>
          <LightStatusBar />
          <View style={{ height: insets.top, backgroundColor: colors.deep }} />
        </>
      ) : null}
      {header}
      {scroll === 'none' ? (
        <View style={styles.fill}>{children}</View>
      ) : scroll ? (
        <ScrollView
          style={styles.fill}
          contentContainerStyle={[!canopy && styles.content, clearance]}
          keyboardShouldPersistTaps="handled"
        >
          {canopy ? (
            <>
              {canopy}
              <View style={[styles.content, styles.below]}>{children}</View>
            </>
          ) : (
            children
          )}
        </ScrollView>
      ) : (
        <View style={[styles.fill, styles.content, clearance]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: screenPadding, paddingVertical: spacing.sm, gap: gap.card },
  below: { paddingTop: spacing.md },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: gap.card,
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
});
