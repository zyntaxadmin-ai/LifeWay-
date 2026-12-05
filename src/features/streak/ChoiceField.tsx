import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DETAIL_MAX } from '@/domain/cleanStreak';
import { Chip, Text, TextField } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';

type ChoiceFieldProps = {
  label: string;
  options: readonly string[];
  value: string | null;
  onChange: (value: string | null) => void;
};

/** Preset chips plus "Other" with a free text field. Tapping a choice again clears it. */
export function ChoiceField({ label, options, value, onChange }: ChoiceFieldProps) {
  const [other, setOther] = useState(() => value !== null && !options.includes(value));
  return (
    <View style={styles.field}>
      <Text variant="caption">{label}</Text>
      <View style={styles.chips}>
        {options.map((option) => (
          <Chip
            key={option}
            label={option}
            accessibilityLabel={`${label}: ${option}`}
            selected={!other && value === option}
            onPress={() => {
              onChange(!other && value === option ? null : option);
              setOther(false);
            }}
          />
        ))}
        <Chip
          label="Other"
          accessibilityLabel={`${label}: Other`}
          selected={other}
          onPress={() => {
            onChange(null);
            setOther(!other);
          }}
        />
      </View>
      {other ? (
        <TextField
          inSheet
          labelInside
          label={`Other ${label.toLowerCase()}`}
          value={value ?? ''}
          onChangeText={onChange}
          maxLength={DETAIL_MAX}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: gap.tight },
});
