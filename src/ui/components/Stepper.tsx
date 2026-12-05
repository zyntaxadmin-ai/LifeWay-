import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { fontFamily, maxFontScale, radius, size, typography } from '../theme';
import { useTheme } from '../useTheme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type StepperProps = {
  /** What is being changed, for screen readers: "minutes". */
  label: string;
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
  canIncrease?: boolean;
  /** Lets an exact number be typed. Return false to ignore a value. */
  onType?: (value: number) => boolean;
  inSheet?: boolean;
};

export function Stepper({
  label,
  value,
  onDecrease,
  onIncrease,
  canDecrease = true,
  canIncrease = true,
  onType,
  inSheet,
}: StepperProps) {
  const { colors } = useTheme();
  // Holds what is being typed until the field is left.
  const [typed, setTyped] = useState<string | null>(null);
  const Input = inSheet ? BottomSheetTextInput : TextInput;

  const step = (action: () => void) => () => {
    setTyped(null);
    action();
  };

  return (
    <View style={[styles.row, { borderColor: colors.border }]}>
      <IconButton
        icon="minus"
        accessibilityLabel={`Decrease ${label}`}
        onPress={step(onDecrease)}
        disabled={!canDecrease}
      />
      {onType ? (
        <Input
          accessibilityLabel={label}
          value={typed ?? value}
          onChangeText={(text) => {
            const digits = text.replace(/\D/g, '');
            setTyped(digits);
            if (digits) onType(Number(digits));
          }}
          onBlur={() => setTyped(null)}
          keyboardType="number-pad"
          maxLength={2}
          selectTextOnFocus
          maxFontSizeMultiplier={maxFontScale}
          cursorColor={colors.primary}
          selectionColor={colors.primary}
          selectionHandleColor={colors.primary}
          underlineColorAndroid={colors.transparent}
          style={[styles.input, { color: colors.text }]}
        />
      ) : (
        <View accessible accessibilityLabel={`${value} ${label}`} style={styles.value}>
          <Text variant="sectionHeading">{value}</Text>
        </View>
      )}
      <IconButton
        icon="plus"
        accessibilityLabel={`Increase ${label}`}
        onPress={step(onIncrease)}
        disabled={!canIncrease}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: size.hairline,
    borderRadius: radius.card,
  },
  value: { minWidth: size.stepperValue, alignItems: 'center' },
  input: {
    width: size.stepperValue,
    minHeight: size.touchTarget,
    padding: 0,
    textAlign: 'center',
    fontFamily: fontFamily.semiBold,
    fontSize: typography.sectionHeading.fontSize,
  },
});
