import {
  afterQuietHours,
  BACKUP_FRESH_MS,
  MAX_SCHEDULED,
  momentOf,
  planNotifications,
  type PlanInput,
} from '../notificationPlan';
import type { Task, TaskOccurrence } from '../types';

const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes).getTime();

const task = (id: string, time: string, extra: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  note: null,
  time,
  repeatType: 'daily',
  weekdaysMask: 0b1111111,
  oneTimeDate: null,
  startDate: '2026-12-01',
  endDate: null,
  reminder: true,
  priority: 'normal',
  createdAt: 1,
  updatedAt: 1,
  ...extra,
});

const base = (extra: Partial<PlanInput> = {}, settings: Partial<PlanInput['settings']> = {}): PlanInput => ({
  now: at(7, 8, 0), // Monday 7 December 2026
  today: '2026-12-07',
  features: ['routine', 'workout', 'streak'],
  tasks: [],
  occurrences: [],
  workoutLoggedToday: false,
  settings: {
    notif_routine: true,
    notif_workout: false,
    notif_streak: false,
    review_enabled: false,
    review_time: '21:30',
    workout_reminder_time: '20:00',
    streak_reminder_time: '21:00',
    notif_backup: false,
    backup_day: 'sun',
    backup_time: '10:00',
    last_backup_at: null,
    quiet_start: '22:00',
    quiet_end: '07:00',
    ...settings,
  },
  ...extra,
});

describe('quiet hours', () => {
  it('leaves times outside quiet hours alone', () => {
    expect(afterQuietHours(at(7, 12), '22:00', '07:00')).toBe(at(7, 12));
    expect(afterQuietHours(at(7, 7, 0), '22:00', '07:00')).toBe(at(7, 7, 0));
    expect(afterQuietHours(at(7, 21, 59), '22:00', '07:00')).toBe(at(7, 21, 59));
  });

  it('moves the evening part of a span past midnight to the next morning', () => {
    expect(afterQuietHours(at(7, 22, 0), '22:00', '07:00')).toBe(at(8, 7, 0));
    expect(afterQuietHours(at(7, 23, 30), '22:00', '07:00')).toBe(at(8, 7, 0));
  });

  it('moves the early part of a span to the same morning', () => {
    expect(afterQuietHours(at(8, 0, 0), '22:00', '07:00')).toBe(at(8, 7, 0));
    expect(afterQuietHours(at(8, 6, 59), '22:00', '07:00')).toBe(at(8, 7, 0));
  });

  it('handles quiet hours inside one day', () => {
    expect(afterQuietHours(at(7, 13, 15), '13:00', '15:00')).toBe(at(7, 15, 0));
    expect(afterQuietHours(at(7, 15, 0), '13:00', '15:00')).toBe(at(7, 15, 0));
  });

  it('has no quiet hours when start and end are equal', () => {
    expect(afterQuietHours(at(7, 3), '08:00', '08:00')).toBe(at(7, 3));
  });

  it('moves a month end late evening into the next month', () => {
    const result = afterQuietHours(new Date(2026, 11, 31, 23, 0).getTime(), '22:00', '07:00');
    expect(result).toBe(new Date(2027, 0, 1, 7, 0).getTime());
  });
});

describe('task reminders', () => {
  it('fires at the task time and only for tasks with a reminder', () => {
    const plan = planNotifications(
      base({ tasks: [task('a', '09:00'), task('b', '10:00', { reminder: false })] }),
    );
    expect(plan.filter((item) => item.id.includes(':2026-12-07:'))).toEqual([
      expect.objectContaining({ at: at(7, 9, 0), body: 'Task a', target: 'routine', channel: 'routine' }),
    ]);
  });

  it('covers seven days and no more', () => {
    const plan = planNotifications(base({ tasks: [task('a', '09:00')] }));
    expect(plan).toHaveLength(7);
    expect(plan[6]?.at).toBe(at(13, 9, 0));
  });

  it('skips moments that have passed', () => {
    const plan = planNotifications(base({ tasks: [task('a', '07:30')], now: at(7, 8, 0) }));
    expect(plan).toHaveLength(6);
    expect(plan[0]?.at).toBe(at(8, 7, 30));
  });

  it('skips tasks that are done or dismissed that day', () => {
    const occurrences: TaskOccurrence[] = [
      { taskId: 'a', date: '2026-12-07', state: 'done', completedAt: 1 },
      { taskId: 'a', date: '2026-12-08', state: 'dismissed', completedAt: null },
    ];
    const plan = planNotifications(base({ tasks: [task('a', '09:00')], occurrences }));
    expect(plan.map((item) => item.id)).not.toContain('lw:task:2026-12-07:a');
    expect(plan.map((item) => item.id)).not.toContain('lw:task:2026-12-08:a');
    expect(plan).toHaveLength(5);
  });

  it('respects the repeat rule', () => {
    const monday = task('m', '09:00', { repeatType: 'weekdays', weekdaysMask: 0b0000001 });
    const plan = planNotifications(base({ tasks: [monday] }));
    expect(plan.map((item) => item.id)).toEqual(['lw:task:2026-12-07:m']);
    expect(plan).toHaveLength(1);
  });

  it('moves a reminder in quiet hours to the end of quiet hours', () => {
    const plan = planNotifications(base({ tasks: [task('n', '23:00')] }));
    expect(plan[0]?.at).toBe(at(8, 7, 0));
  });

  it('is off when the routine switch or feature is off', () => {
    const off = planNotifications(base({ tasks: [task('a', '09:00')] }, { notif_routine: false }));
    expect(off).toHaveLength(0);
    const gone = planNotifications(base({ tasks: [task('a', '09:00')], features: ['workout'] }));
    expect(gone).toHaveLength(0);
  });
});

describe('workout, streak, review and backup reminders', () => {
  it('uses the exact texts', () => {
    const plan = planNotifications(
      base({}, { notif_workout: true, notif_streak: true, review_enabled: true }),
    );
    const bodies = new Set(plan.map((item) => item.body));
    expect(bodies).toEqual(new Set(["Log today's workout.", 'Time to check in.', 'Review your day.']));
  });

  it('skips the workout reminder only for a day that is already logged', () => {
    const plan = planNotifications(base({ workoutLoggedToday: true }, { notif_workout: true }));
    const days = plan.filter((item) => item.target === 'workout');
    expect(days).toHaveLength(6);
    expect(days[0]?.at).toBe(at(8, 20, 0));
  });

  it('never names the habit in the streak reminder', () => {
    const plan = planNotifications(base({}, { notif_streak: true }));
    for (const item of plan) {
      expect(item.title).toBe('Life Line');
      expect(item.body).toBe('Time to check in.');
    }
  });

  it('schedules the backup reminder once, on its weekday', () => {
    const plan = planNotifications(base({}, { notif_backup: true, backup_day: 'sun', backup_time: '10:00' }));
    expect(plan).toHaveLength(1);
    expect(plan[0]).toEqual(expect.objectContaining({ at: at(13, 10, 0), body: 'Back up your data.', target: 'backup' }));
  });

  it('skips the backup reminder when the last backup is within 6 days', () => {
    const reminder = at(13, 10, 0);
    const fresh = planNotifications(
      base({}, { notif_backup: true, last_backup_at: reminder - BACKUP_FRESH_MS + 1 }),
    );
    expect(fresh).toHaveLength(0);
    const stale = planNotifications(
      base({}, { notif_backup: true, last_backup_at: reminder - BACKUP_FRESH_MS }),
    );
    expect(stale).toHaveLength(1);
  });

  it('only offers review for routine and workout or streak for their own feature', () => {
    const plan = planNotifications(
      base({ features: ['workout'] }, { notif_workout: true, notif_streak: true, review_enabled: true }),
    );
    expect(new Set(plan.map((item) => item.target))).toEqual(new Set(['workout']));
  });
});

describe('the cap', () => {
  it('never schedules more than 60, keeping the soonest', () => {
    const tasks = Array.from({ length: 20 }, (_, index) =>
      task(`t${String(index).padStart(2, '0')}`, `${String(8 + (index % 12)).padStart(2, '0')}:00`),
    );
    const plan = planNotifications(base({ tasks }));
    expect(plan).toHaveLength(MAX_SCHEDULED);
    const times = plan.map((item) => item.at);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(plan[0]?.at).toBeLessThan(at(8, 0));
  });
});

describe('moments', () => {
  it('builds a local moment from a date and time', () => {
    expect(momentOf('2026-12-07', '09:05')).toBe(at(7, 9, 5));
  });
});
