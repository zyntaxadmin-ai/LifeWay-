import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import type { Weekday } from '@/domain/settings';
import {
  notificationAccess,
  requestNotificationAccess,
  type NotificationAccess,
} from '@/services/notifications';
import { useSettingsStore } from '@/store/settingsStore';
import { Button, Chip, Screen, Text, TimeField, TopBar } from '@/ui/components';
import { spacing } from '@/ui/theme';

import { ControlRow, SettingsSection, SwitchRow } from './rows';
import { useSetting } from './useSetting';

const DAYS: { value: Weekday; label: string }[] = [
  { value: 'mon', label: 'Mon' },
  { value: 'tue', label: 'Tue' },
  { value: 'wed', label: 'Wed' },
  { value: 'thu', label: 'Thu' },
  { value: 'fri', label: 'Fri' },
  { value: 'sat', label: 'Sat' },
  { value: 'sun', label: 'Sun' },
];

export function NotificationsScreen() {
  const [access, setAccess] = useState<NotificationAccess>('undetermined');
  const timeFormat = useSettingsStore((state) => state.settings.time_format);
  const [routine, setRoutine] = useSetting('notif_routine');
  const [workout, setWorkout] = useSetting('notif_workout');
  const [workoutTime, setWorkoutTime] = useSetting('workout_reminder_time');
  const [streak, setStreak] = useSetting('notif_streak');
  const [streakTime, setStreakTime] = useSetting('streak_reminder_time');
  const [review, setReview] = useSetting('review_enabled');
  const [reviewTime, setReviewTime] = useSetting('review_time');
  const [backup, setBackup] = useSetting('notif_backup');
  const [backupDay, setBackupDay] = useSetting('backup_day');
  const [backupTime, setBackupTime] = useSetting('backup_time');
  const [quietStart, setQuietStart] = useSetting('quiet_start');
  const [quietEnd, setQuietEnd] = useSetting('quiet_end');

  useEffect(() => {
    void notificationAccess().then(setAccess);
  }, []);

  /** Turning a reminder on is the moment to ask for permission. */
  const toggle = (save: (value: boolean) => void) => (value: boolean) => {
    save(value);
    if (value && access !== 'granted') void requestNotificationAccess().then(setAccess);
  };

  return (
    <Screen header={<TopBar title="Notifications" showBack />}>
      {access === 'blocked' ? (
        <View style={styles.note}>
          <Text>Notifications are turned off for Life Line in the system settings.</Text>
          <Button variant="outline" label="Open settings" onPress={() => void Linking.openSettings()} />
        </View>
      ) : null}
      <SettingsSection title="Reminders">
        <SwitchRow title="Routine" subtitle="At the time of each task that has a reminder." value={routine} onChange={toggle(setRoutine)} />
        <SwitchRow title="Workout" value={workout} onChange={toggle(setWorkout)} />
        {workout ? (
          <ControlRow title="Workout reminder time">
            <TimeField label="Time" value={workoutTime} onChange={setWorkoutTime} timeFormat={timeFormat} />
          </ControlRow>
        ) : null}
        <SwitchRow title="Streak" value={streak} onChange={toggle(setStreak)} />
        {streak ? (
          <ControlRow title="Streak reminder time">
            <TimeField label="Time" value={streakTime} onChange={setStreakTime} timeFormat={timeFormat} />
          </ControlRow>
        ) : null}
        <SwitchRow title="Review" subtitle="A prompt to review your day." value={review} onChange={toggle(setReview)} />
        {review ? (
          <ControlRow title="Review time">
            <TimeField label="Time" value={reviewTime} onChange={setReviewTime} timeFormat={timeFormat} />
          </ControlRow>
        ) : null}
        <SwitchRow title="Weekly backup reminder" value={backup} onChange={toggle(setBackup)} />
        {backup ? (
          <ControlRow title="Backup reminder day and time">
            <View style={styles.days}>
              {DAYS.map((day) => (
                <Chip key={day.value} label={day.label} selected={backupDay === day.value} onPress={() => setBackupDay(day.value)} />
              ))}
            </View>
            <TimeField label="Time" value={backupTime} onChange={setBackupTime} timeFormat={timeFormat} />
          </ControlRow>
        ) : null}
      </SettingsSection>
      <SettingsSection title="Quiet hours">
        <ControlRow title="Start" subtitle="Reminders in this period wait until it ends.">
          <TimeField label="Start" value={quietStart} onChange={setQuietStart} timeFormat={timeFormat} />
        </ControlRow>
        <ControlRow title="End">
          <TimeField label="End" value={quietEnd} onChange={setQuietEnd} timeFormat={timeFormat} />
        </ControlRow>
      </SettingsSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { gap: spacing.xs },
  days: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xs },
});
