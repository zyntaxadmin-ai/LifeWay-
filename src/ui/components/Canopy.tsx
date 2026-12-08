import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, screenPadding, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type CanopyProps = {
  title: string;
  /** A small line above the title, such as the weekday above a date. */
  caption?: string;
  children?: ReactNode;
  /** Pulls the canopy out to the screen edges when it sits inside padded content. */
  bleed?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * The deep blue head of a tab screen. It carries the title, settings and the one
 * thing that matters on that tab. Everything below it is calm and light.
 */
export function Canopy({ title, caption, children, bleed, style }: CanopyProps) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.canopy, { backgroundColor: colors.deep }, bleed && styles.bleed, style]}>
      <View style={styles.bar}>
        <View
          accessible
          accessibilityRole="header"
          accessibilityLabel={[caption, title].filter(Boolean).join(', ')}
          style={styles.titles}
        >
          {caption ? (
            <Text variant="secondary" color="onDeepMuted">
              {caption}
            </Text>
          ) : null}
          <Text variant="screenTitle" color="onPrimary">
            {title}
          </Text>
        </View>
        <View style={styles.action}>
          <IconButton onDeep icon="settings" accessibilityLabel="Settings" onPress={() => router.push('/settings')} />
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  canopy: {
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    gap: spacing.md,
    borderBottomLeftRadius: radius.canopy,
    borderBottomRightRadius: radius.canopy,
  },
  bleed: { marginHorizontal: -screenPadding },
  bar: { flexDirection: 'row', alignItems: 'center' },
  titles: { flex: 1, minHeight: size.touchTarget, justifyContent: 'center' },
  action: { marginRight: -(size.touchTarget - size.iconButton) / 2 },
});
