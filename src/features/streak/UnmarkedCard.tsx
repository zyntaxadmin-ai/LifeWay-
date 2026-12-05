import { StyleSheet, View } from 'react-native';

import { formatShortDate, type DateString } from '@/domain/dates';
import { Button, Card, Divider, Text } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';

type UnmarkedCardProps = {
  dates: readonly DateString[];
  onClean: (date: DateString) => void;
  onSlip: (date: DateString) => void;
};

export function UnmarkedCard({ dates, onClean, onSlip }: UnmarkedCardProps) {
  return (
    <Card style={styles.card}>
      <Text variant="taskTitle" accessibilityRole="header">
        Days not marked: {dates.length}
      </Text>
      {dates.map((date) => (
        <View key={date}>
          <Divider />
          <View style={styles.row}>
            <Text variant="secondary" style={styles.date}>
              {formatShortDate(date)}
            </Text>
            <Button
              small
              label="Clean"
              accessibilityLabel={`Mark ${formatShortDate(date)} clean`}
              onPress={() => onClean(date)}
            />
            <Button
              small
              variant="outline"
              label="Slip"
              accessibilityLabel={`Mark ${formatShortDate(date)} as a slip`}
              onPress={() => onSlip(date)}
            />
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: gap.card,
    paddingTop: spacing.xs,
  },
  date: { flexGrow: 1 },
});
