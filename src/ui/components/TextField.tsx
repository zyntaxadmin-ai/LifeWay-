import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { fontFamily, maxFontScale, radius, size, spacing, typography } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  maxLength?: number;
  multiline?: boolean;
  /** Inside a bottom sheet the input must tell the sheet about the keyboard. */
  inSheet?: boolean;
  returnKeyType?: TextInputProps['returnKeyType'];
};

export function TextField({ label, multiline, inSheet, ...input }: TextFieldProps) {
  const { colors } = useTheme();
  const Input = inSheet ? BottomSheetTextInput : TextInput;
  return (
    <View style={styles.wrap}>
      <Text variant="secondary">{label}</Text>
      <Input
        {...input}
        accessibilityLabel={label}
        multiline={multiline}
        maxFontSizeMultiplier={maxFontScale}
        cursorColor={colors.primary}
        selectionColor={colors.primary}
        selectionHandleColor={colors.primary}
        underlineColorAndroid={colors.transparent}
        style={[
          styles.input,
          multiline && styles.multiline,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  input: {
    minHeight: size.touchTarget,
    borderWidth: size.hairline,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fontFamily.regular,
    fontSize: typography.body.fontSize,
  },
  multiline: { minHeight: size.noteField, textAlignVertical: 'top' },
});
