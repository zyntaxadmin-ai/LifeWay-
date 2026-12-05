import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  useBottomSheetTimingConfigs,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { motion, opacity, radius, size, spacing, screenPadding } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

type SheetContainerProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** What Android back does inside a sheet with more than one view. */
  onBack?: () => void;
  children: ReactNode;
};

export function SheetContainer({ visible, onClose, onBack, title, children }: SheetContainerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const sheet = useRef<BottomSheetModal>(null);
  const timing = useBottomSheetTimingConfigs({
    duration: motion.sheet,
    easing: Easing.out(Easing.ease),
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
      backgroundStyle={{ backgroundColor: colors.surface, borderRadius: radius.large }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: size.sheetHandle }}
    >
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.md }]}
      >
        {title ? (
          <Text variant="sectionHeading" accessibilityRole="header">
            {title}
          </Text>
        ) : null}
        {children}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: screenPadding, paddingTop: spacing.sm, gap: spacing.md },
});
