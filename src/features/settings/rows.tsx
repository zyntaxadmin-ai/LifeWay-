import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Divider, Icon, ListRow, Text, Toggle } from '@/ui/components';
import { spacing } from '@/ui/theme';

/** A heading and a white card whose rows are separated by thin dividers. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View style={styles.section}>
      <Text variant="sectionHeading" accessibilityRole="header">
        {title}
      </Text>
      <Card style={styles.card}>
        {rows.map((row, index) => (
          <View key={index}>
            {index > 0 ? <Divider /> : null}
            {row}
          </View>
        ))}
      </Card>
    </View>
  );
}

export function NavRow({ title, subtitle, onPress }: { title: string; subtitle?: string; onPress: () => void }) {
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      onPress={onPress}
      right={<Icon name="chevronRight" color="textSecondary" />}
    />
  );
}

type SwitchRowProps = {
  title: string;
  subtitle?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
};

export function SwitchRow({ title, subtitle, value, onChange, disabled }: SwitchRowProps) {
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      right={<Toggle value={value} onChange={onChange} accessibilityLabel={title} disabled={disabled} />}
    />
  );
}

/** A row with a control under its title, such as a segmented control. */
export function ControlRow({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <View style={styles.control}>
      <View>
        <Text>{title}</Text>
        {subtitle ? <Text variant="secondary">{subtitle}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  card: { paddingVertical: spacing.xs },
  control: { paddingVertical: spacing.sm + spacing.xs, gap: spacing.sm },
});
