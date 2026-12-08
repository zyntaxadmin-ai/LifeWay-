import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  useBottomSheetTimingConfigs,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { easing, gap, motion, opacity, radius, screenPadding, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Text } from './Text';

type SheetContainerProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** The sheet's main action, a small pill at the top right. */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  /** For a sheet with more than one view: shows a back arrow, and Android back does the same. */
  onBack?: () => void;
  children: ReactNode;
};

export function SheetContainer({
  visible,
  onClose,
  onBack,
  title,
  action,
  children,
}: SheetContainerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const sheet = useRef<BottomSheetModal>(null);
  const timing = useBottomSheetTimingConfigs({
    duration: motion.sheet,
    easing: Easing.bezier(...easing.sheet),
  });

  // dismiss() on a sheet that is not open leaves it unable to open, so track it.
  const presented = useRef(false);
  useEffect(() => {
    if (visible && !presented.current) {
      presented.current = true;
      sheet.current?.present();
    } else if (!visible && presented.current) {
      presented.current = false;
      sheet.current?.dismiss();
    }
  }, [visible]);

  // Runs after a drag or backdrop tap, and after dismiss() has finished.
  const handleDismissed = useCallback(() => {
    if (!presented.current) return;
    presented.current = false;
    onClose();
  }, [onClose]);

  // Android back closes the sheet before it pops the screen.
  useEffect(() => {
    if (!visible) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      (onBack ?? onClose)();
      return true;
    });
    return () => subscription.remove();
  }, [visible, onClose, onBack]);

  const backdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
        opacity={opacity.backdrop}
        accessibilityLabel="Close"
        style={[props.style, { backgroundColor: colors.backdrop }]}
      />
    ),
    [colors.backdrop],
  );

  return (
    <BottomSheetModal
      ref={sheet}
      onDismiss={handleDismissed}
      enableDynamicSizing
      enablePanDownToClose
      animationConfigs={timing}
      backdropComponent={backdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      topInset={insets.top}
      backgroundStyle={{ backgroundColor: colors.surface, borderRadius: radius.sheet }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: size.sheetHandle }}
    >
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.md }]}
      >
        {title ? (
          <View style={styles.header}>
            {onBack ? (
              <View style={styles.back}>
                <IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />
              </View>
            ) : null}
            <Text variant="sectionHeading" accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            {action ? <Button small variant="primary" {...action} /> : null}
          </View>
        ) : null}
        {children}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: screenPadding, gap: gap.card },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: size.touchTarget, gap: spacing.xs },
  back: { marginLeft: -spacing.md + spacing.xs },
  title: { flex: 1 },
});
