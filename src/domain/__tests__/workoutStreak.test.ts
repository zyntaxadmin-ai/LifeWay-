import type { WorkoutLog } from '../types';
import {
  currentStreak,
  doneInMonth,
  doneThisWeek,
  filterHistory,
  logFor,
  logsByDate,
  longestStreak,
  stepDuration,
  weeklyCounts,
  withDetails,
  workoutDayState,
} from '../workoutStreak';

const done = (date: string, over: Partial<WorkoutLog> = {}): WorkoutLog => ({
  date, status: 'done', type: null, durationMin: null, note: null, createdAt: 1, ...over,
});
const rest = (date: string) => done(date, { status: 'rest' });
const TODAY = '2026-12-05';

describe('workout streak', () => {
  it('is zero with no logs', () => {
    expect(currentStreak([], TODAY)).toBe(0);
    expect(longestStreak([])).toBe(0);
  });

  it('counts through yesterday while today is empty', () => {
    expect(currentStreak([done('2026-12-03'), done('2026-12-04')], TODAY)).toBe(2);
  });

  it('lets a rest day neither add nor break', () => {
    const logs = [done('2026-12-02'), rest('2026-12-03'), done('2026-12-04'), rest(TODAY)];
    expect(currentStreak(logs, TODAY)).toBe(2);
    expect(longestStreak(logs)).toBe(2);
  });

  it('never counts rest days on their own', () => {
    expect(currentStreak([rest('2026-12-04'), rest(TODAY)], TODAY)).toBe(0);
    expect(longestStreak([rest('2026-12-04'), rest(TODAY)])).toBe(0);
  });

  it('breaks on a past day with no entry', () => {
    const logs = [done('2026-12-01'), done('2026-12-02'), done('2026-12-04')];
    expect(currentStreak(logs, TODAY)).toBe(1);
    expect(longestStreak(logs)).toBe(2);
    expect(currentStreak([done('2026-12-03')], TODAY)).toBe(0);
  });

  it('runs across months and years', () => {
    const logs = [done('2026-12-31'), done('2027-01-01')];
    expect(currentStreak(logs, '2027-01-01')).toBe(2);
    expect(longestStreak(logs)).toBe(2);
  });

  it('ignores entries after today when the device date moved back', () => {
    expect(currentStreak([done('2026-12-04'), done('2026-12-09')], TODAY)).toBe(1);
    expect(currentStreak([done('2026-12-09')], TODAY)).toBe(0);
  });
});

describe('workout counts', () => {
  const logs = [done('2026-11-29'), done('2026-11-30'), done('2026-12-01'), rest('2026-12-02'), done(TODAY)];

  it('counts done days in the month', () => {
    expect(doneInMonth(logs, TODAY)).toBe(2);
  });

  it('follows the week start', () => {
    expect(doneThisWeek(logs, TODAY, 'mon')).toBe(3);
    expect(doneThisWeek(logs, TODAY, 'sun')).toBe(4);
    expect(doneThisWeek(logs, TODAY, 'sat')).toBe(1);
  });

  it('gives twelve weeks ending with this one', () => {
    const weeks = weeklyCounts(logs, TODAY, 'mon');
    expect(weeks).toHaveLength(12);
    expect(weeks[11]).toEqual({ start: '2026-11-30', count: 3 });
    expect(weeks[10]).toEqual({ start: '2026-11-23', count: 1 });
    expect(weeks[0]!.count).toBe(0);
  });
});

describe('workout days and entries', () => {
  it('marks only past gaps after the first log as missed', () => {
    const byDate = logsByDate([done('2026-12-02')]);
    const state = (date: string) => workoutDayState(byDate, '2026-12-02', date, TODAY);
    expect(['2026-12-01', '2026-12-02', '2026-12-03', TODAY, '2026-12-06'].map(state)).toEqual([
      'empty', 'done', 'missed', 'empty', 'future',
    ]);
  });

  it('replaces a rest entry with done and keeps details on the same status', () => {
    expect(logFor(rest(TODAY), TODAY, 'done', 7)).toEqual(done(TODAY, { createdAt: 7 }));
    const detailed = done(TODAY, { type: 'run', durationMin: 30 });
    expect(logFor(detailed, TODAY, 'done', 7)).toBe(detailed);
    expect(logFor(detailed, TODAY, 'rest', 7).type).toBeNull();
  });

  it('trims the note and steps the duration', () => {
    expect(withDetails(done(TODAY), { type: 'gym', durationMin: 20, note: '  ' }).note).toBeNull();
    expect(stepDuration(null, 1)).toBe(5);
    expect(stepDuration(5, -1)).toBeNull();
    expect(stepDuration(600, 1)).toBe(600);
  });

  it('filters history by type, newest first', () => {
    const logs = [done('2026-12-01', { type: 'gym' }), rest('2026-12-02'), done('2026-12-03', { type: 'run' })];
    expect(filterHistory(logs, 'all').map((l) => l.date)).toEqual(['2026-12-03', '2026-12-02', '2026-12-01']);
    expect(filterHistory(logs, 'gym').map((l) => l.date)).toEqual(['2026-12-01']);
  });
});
