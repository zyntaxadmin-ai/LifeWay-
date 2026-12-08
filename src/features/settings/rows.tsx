import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Divider, Icon, ListRow, Text, Toggle } from '@/ui/components';
import type { IconName } from '@/ui/icons';
import { radius, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/** A heading and a white card whose rows are separated by thin dividers. */
export function SettingsSection({ title, children }: { title?: string; children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View style={styles.section}>
      {title ? (
        <Text variant="sectionHeading" accessibilityRole="header">
          {title}
        </Text>
      ) : null}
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

type NavRowProps = { title: string; subtitle?: string; icon?: IconName; onPress: () => void };

export function NavRow({ title, subtitle, icon, onPress }: NavRowProps) {
  const { colors } = useTheme();
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      onPress={onPress}
      left={
        icon ? (
          <View style={[styles.tile, { backgroundColor: colors.primaryTint }]}>
            <Icon name={icon} size={size.iconSmall} color="primaryText" />
          </View>
        ) : undefined
      }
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
  tile: {
    width: size.iconTile,
    height: size.iconTile,
    borderRadius: radius.day,
    alignItems: 'center',
    justifyContent: 'center',
  },
  control: { paddingVertical: spacing.sm + spacing.xs, gap: spacing.sm },
});
