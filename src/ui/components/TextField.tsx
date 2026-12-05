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
  /** Shows the label inside the empty field instead of above it. */
  labelInside?: boolean;
  /** Inside a bottom sheet the input must tell the sheet about the keyboard. */
  inSheet?: boolean;
  returnKeyType?: TextInputProps['returnKeyType'];
};

export function TextField({ label, labelInside, multiline, inSheet, ...input }: TextFieldProps) {
  const { colors } = useTheme();
  const Input = inSheet ? BottomSheetTextInput : TextInput;
  return (
    <View style={styles.wrap}>
      {labelInside ? null : <Text variant="caption">{label}</Text>}
      <Input
        {...input}
        accessibilityLabel={label}
        placeholder={labelInside ? label : undefined}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        maxFontSizeMultiplier={maxFontScale}
        cursorColor={colors.primary}
        selectionColor={colors.primary}
        selectionHandleColor={colors.primary}
        underlineColorAndroid={colors.transparent}
        style={[
          styles.input,
          multiline && styles.multiline,
          { color: colors.text, backgroundColor: colors.field },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  input: {
    minHeight: size.field,
    borderRadius: radius.field,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fontFamily.regular,
    fontSize: typography.body.fontSize,
  },
  multiline: { minHeight: size.noteField, textAlignVertical: 'top' },
});
