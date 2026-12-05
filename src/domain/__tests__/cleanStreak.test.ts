import {
  bestCleanStreak,
  cleanDayState,
  cleanLog,
  cleanRate,
  currentCleanStreak,
  nextMilestone,
  patternSentences,
  quitLogsByDate,
  slipLog,
  totalCleanDays,
  unmarkedDays,
} from '../cleanStreak';
import { addDaysTo } from '../dates';
import type { QuitLog } from '../types';

const TODAY = '2026-12-20';
const START = '2026-12-01';

const log = (ago: number, status: QuitLog['status'], extra: Partial<QuitLog> = {}): QuitLog => ({
  date: addDaysTo(TODAY, -ago),
  status,
  timeOfDay: null,
  mood: null,
  trigger: null,
  place: null,
  note: null,
  createdAt: 1,
  ...extra,
});
const cleanRun = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => log(from + index, 'clean'));

describe('current clean streak', () => {
  it('is zero with nothing marked', () => {
    expect(currentCleanStreak([], TODAY, TODAY)).toBe(0);
  });
  it('counts through yesterday while today is unmarked', () => {
    expect(currentCleanStreak(cleanRun(1, 3), START, TODAY)).toBe(3);
    expect(currentCleanStreak(cleanRun(0, 3), START, TODAY)).toBe(4);
  });
  it('resets on a slip, today included', () => {
    expect(currentCleanStreak([...cleanRun(1, 3), log(0, 'slip')], START, TODAY)).toBe(0);
    expect(currentCleanStreak([...cleanRun(0, 1), log(2, 'slip'), log(3, 'clean')], START, TODAY)).toBe(2);
  });
  it('waits for days unmarked within a week and breaks on older ones', () => {
    expect(currentCleanStreak([log(0, 'clean'), log(8, 'clean')], START, TODAY)).toBe(2);
    expect(currentCleanStreak([log(0, 'clean'), ...cleanRun(1, 7), log(9, 'clean')], START, TODAY)).toBe(8);
  });
});

describe('other counts', () => {
  const logs = [...cleanRun(0, 1), log(2, 'slip'), ...cleanRun(3, 7)];
  it('finds the best run and the total', () => {
    expect(bestCleanStreak(logs, START, TODAY)).toBe(5);
    expect(totalCleanDays(logs, TODAY)).toBe(7);
    expect(bestCleanStreak([], TODAY, TODAY)).toBe(0);
  });
  it('rates tracked days only, counting unmarked as not clean', () => {
    expect(cleanRate([log(0, 'clean')], addDaysTo(TODAY, -3), TODAY)).toBe(25);
    expect(cleanRate(cleanRun(0, 29), addDaysTo(TODAY, -90), TODAY)).toBe(100);
    expect(cleanRate([], TODAY, TODAY)).toBe(0);
  });
  it('ignores entries after today when the clock is set back', () => {
    const ahead = [log(-2, 'clean'), log(0, 'clean')];
    expect(currentCleanStreak(ahead, START, TODAY)).toBe(1);
    expect(totalCleanDays(ahead, TODAY)).toBe(1);
  });
});

describe('days', () => {
  it('lists unmarked days of the last week from the start date', () => {
    expect(unmarkedDays([log(2, 'slip')], addDaysTo(TODAY, -3), TODAY)).toEqual([
      addDaysTo(TODAY, -1),
      addDaysTo(TODAY, -3),
    ]);
    expect(unmarkedDays([], START, TODAY)).toHaveLength(7);
    expect(unmarkedDays([], TODAY, TODAY)).toEqual([]);
  });
  it('names the state of a day', () => {
    const byDate = quitLogsByDate([log(1, 'slip')]);
    expect(cleanDayState(byDate, START, addDaysTo(TODAY, -1), TODAY)).toBe('slip');
    expect(cleanDayState(byDate, START, TODAY, TODAY)).toBe('unmarked');
    expect(cleanDayState(byDate, START, '2026-11-30', TODAY)).toBe('untracked');
    expect(cleanDayState(byDate, START, '2026-12-21', TODAY)).toBe('future');
  });
});

describe('entries', () => {
  it('replaces a clean mark with a slip and keeps slip details', () => {
    const slip = slipLog(log(0, 'clean'), TODAY, 5, {
      timeOfDay: 'evening',
      mood: '  ',
      trigger: ' Phone ',
      place: null,
    });
    expect(slip).toMatchObject({ status: 'slip', timeOfDay: 'evening', mood: null, trigger: 'Phone' });
    expect(slipLog(slip, TODAY, 9)).toBe(slip);
    expect(cleanLog(slip, TODAY, 9)).toMatchObject({ status: 'clean', trigger: null });
  });
});

describe('patterns and milestones', () => {
  const detailed = (count: number, extra: Partial<QuitLog>) =>
    Array.from({ length: count }, (_, index) => log(index, 'slip', extra));

  it('needs five slips with details', () => {
    expect(patternSentences(detailed(4, { timeOfDay: 'late_night' }))).toEqual([]);
  });
  it('needs a share of 40 percent and three appearances, and stops at two', () => {
    const slips = detailed(5, { timeOfDay: 'late_night', trigger: 'Phone', place: 'Bedroom' });
    expect(patternSentences(slips)).toEqual([
      'Most slips happen late at night.',
      'Common trigger: Phone.',
    ]);
    const mixed = [
      ...detailed(2, { place: 'Home' }),
      ...detailed(2, { place: 'Work' }),
      ...detailed(1, { place: 'Outside' }),
    ];
    expect(patternSentences(mixed)).toEqual([]);
  });
  it('gives the next milestone', () => {
    expect(nextMilestone(0)).toBe(3);
    expect(nextMilestone(7)).toBe(14);
    expect(nextMilestone(90)).toBeNull();
  });
});
