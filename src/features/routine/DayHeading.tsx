import { StyleSheet, View } from 'react-native';

import { progressText, type Progress } from '@/domain/recurrence';
import { Button, ProgressBar, Text } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';

type DayHeadingProps = {
  title: string;
  progress: Progress;
  onTemplates: () => void;
  /** Left out when there is nothing to review. */
  onReview?: () => void;
};

export function DayHeading({ title, progress, onTemplates, onReview }: DayHeadingProps) {
  return (
    <View>
      <View style={styles.row}>
        <Text variant="sectionHeading" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Button small variant="text" label="Templates" onPress={onTemplates} />
        {onReview ? <Button small variant="text" label="Review day" onPress={onReview} /> : null}
      </View>
      <View style={styles.progress}>
        <Text variant="caption">{progressText(progress)}</Text>
        <View style={styles.bar}>
          <ProgressBar
            progress={progress.total === 0 ? 0 : progress.done / progress.total}
            accessibilityLabel={progressText(progress)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.md },
  title: { flexGrow: 1 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: gap.card },
  bar: { flex: 1 },
});
