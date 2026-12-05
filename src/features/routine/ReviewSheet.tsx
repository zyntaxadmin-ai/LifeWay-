import { useEffect, useState } from 'react';

import { getDatabase } from '@/db/client';
import { findReview, saveReview } from '@/db/repositories/reviewsRepository';
import type { DateString } from '@/domain/dates';
import type { Progress } from '@/domain/recurrence';
import type { DayReview } from '@/domain/types';
import { mutate } from '@/store/mutate';
import { useUiStore } from '@/store/uiStore';
import { ProgressBar, SheetContainer, Text, TextField } from '@/ui/components';

type ReviewSheetProps = {
  visible: boolean;
  date: DateString;
  progress: Progress;
  onClose: () => void;
};

type Loaded = { date: DateString; review: DayReview | null };

export function ReviewSheet({ visible, date, progress, onClose }: ReviewSheetProps) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [well, setWell] = useState('');
  const [fix, setFix] = useState('');

  // Read the saved text each time the sheet opens.
  useEffect(() => {
    if (!visible) return;
    let current = true;
    setLoaded(null);
    getDatabase()
      .then((db) => findReview(db, date))
      .then((review) => {
        if (!current) return;
        setWell(review?.noteWell ?? '');
        setFix(review?.noteFix ?? '');
        setLoaded({ date, review });
      })
      .catch(() => {
        if (current) useUiStore.getState().showNotice('The review could not be read.');
      });
    return () => {
      current = false;
    };
  }, [visible, date]);

  const save = async () => {
    const saved = await mutate((db) =>
      saveReview(db, {
        date,
        noteWell: well.trim(),
        noteFix: fix.trim(),
        tasksDone: progress.done,
        tasksTotal: progress.total,
        createdAt: loaded?.review?.createdAt ?? Date.now(),
      }),
    );
    if (saved) onClose();
  };

  return (
    <SheetContainer
      visible={visible}
      onClose={onClose}
      title="Review day"
      action={{ label: 'Save', onPress: () => void save(), disabled: loaded?.date !== date }}
    >
      <Text variant="sectionHeading">{`${progress.done} of ${progress.total} tasks done`}</Text>
      <ProgressBar
        progress={progress.total === 0 ? 0 : progress.done / progress.total}
        accessibilityLabel={`${progress.done} of ${progress.total} tasks done`}
      />
      <TextField inSheet label="What went well" value={well} onChangeText={setWell} />
      <TextField inSheet label="What to fix" value={fix} onChangeText={setFix} />
    </SheetContainer>
  );
}
