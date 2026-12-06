import { addDaysTo, lastDates } from '../dates';
import {
  cleanSummary,
  observation,
  periodDates,
  routineSummary,
  workoutSummary,
  type InsightsData,
  type ObservationInput,
} from '../insights';
import type { QuitLog, Task, TaskOccurrence, WorkoutLog } from '../types';

const TODAY = '2026-12-04';

const task: Task = {
  id: 'a',
  title: 'Read',
  note: null,
  time: '08:00',
  repeatType: 'daily',
  weekdaysMask: 0,
  oneTimeDate: null,
  startDate: '2026-08-01',
  endDate: null,
  reminder: false,
  priority: 'normal',
  createdAt: 1,
  updatedAt: 1,
};

const tick = (date: string): TaskOccurrence => ({ taskId: 'a', date, state: 'done', completedAt: 1 });
const workout = (date: string): WorkoutLog => ({
  date, status: 'done', type: null, durationMin: null, note: null, createdAt: 1,
});
const quit = (date: string, status: 'clean' | 'slip'): QuitLog => ({
  date, status, timeOfDay: null, mood: null, trigger: null, place: null, note: null, createdAt: 1,
});

const data = (over: Partial<InsightsData> = {}): InsightsData => ({
  tasks: [],
  occurrences: [],
  workoutLogs: [],
  quitLogs: [],
  quitStart: null,
  ...over,
});

const input = (over: Partial<ObservationInput> = {}): ObservationInput => ({
  data: data(),
  features: ['routine', 'workout', 'streak'],
  today: TODAY,
  period: 'week',
  streakVisible: true,
  ...over,
});

describe('period', () => {
  it('is the last 7 or 30 days ending today', () => {
    expect(periodDates('week', TODAY)).toEqual(lastDates(TODAY, 7));
    expect(periodDates('week', TODAY)[0]).toBe('2026-11-28');
    expect(periodDates('month', TODAY)).toHaveLength(30);
    expect(periodDates('month', TODAY).at(-1)).toBe(TODAY);
  });
});

describe('routine summary', () => {
  it('is done divided by planned, with gaps for days with no tasks', () => {
    const dates = ['2026-12-01', '2026-12-02', '2026-12-03', TODAY];
    const result = routineSummary(
      data({
        tasks: [task, { ...task, id: 'b', startDate: '2026-12-02', repeatType: 'once', oneTimeDate: '2026-12-02' }],
        occurrences: [tick('2026-12-01'), tick('2026-12-02')],
      }),
      dates,
    );
    // 1 Dec: 1 of 1. 2 Dec: 1 of 2. 3 Dec: 0 of 1. 4 Dec: 0 of 1.
    expect(result.values).toEqual([100, 50, 0, 0]);
    expect(result.rate).toBe(Math.round((2 / 5) * 100));
  });

  it('has no rate without tasks', () => {
    expect(routineSummary(data(), ['2026-12-01'])).toEqual({ rate: null, values: [null] });
  });
});

describe('workout summary', () => {
  it('counts done days and the running total', () => {
    const dates = lastDates(TODAY, 4);
    const result = workoutSummary(
      [workout('2026-12-02'), { ...workout('2026-12-03'), status: 'rest' }, workout(TODAY)],
      dates,
    );
    expect(result).toEqual({ days: 2, values: [0, 1, 1, 2] });
  });
});

describe('clean summary', () => {
  it('counts clean days, the streak and the streak after each date', () => {
    const logs = [quit('2026-12-01', 'clean'), quit('2026-12-02', 'clean'), quit('2026-12-03', 'slip'), quit(TODAY, 'clean')];
    const dates = lastDates(TODAY, 5);
    const result = cleanSummary(logs, '2026-12-01', dates, TODAY);
    expect(result.cleanDays).toBe(3);
    expect(result.streak).toBe(1);
    expect(result.values).toEqual([null, 1, 2, 0, 1]);
  });

  it('is empty before tracking starts', () => {
    expect(cleanSummary([], null, ['2026-12-01'], TODAY)).toEqual({ cleanDays: 0, streak: 0, values: [null] });
  });
});

/** Twenty days of one daily task: every day listed here is done, the others are not. */
const history = (doneOn: (date: string) => boolean, days = 20) => {
  const dates = lastDates(addDaysTo(TODAY, -1), days);
  // The task starts with the history, so days before it plan nothing.
  return { dates, tasks: [{ ...task, startDate: dates[0]! }], occurrences: dates.filter(doneOn).map(tick) };
};

describe('observation', () => {
  it('says nothing is logged when there is nothing', () => {
    expect(observation(input())).toBe('Nothing logged yet.');
  });

  it('gives the routine rate when there is too little data to compare', () => {
    const { tasks, occurrences } = history((date) => date > '2026-12-01', 10);
    const result = observation(input({ data: data({ tasks, occurrences }) }));
    expect(result).toMatch(/^Routine completion was \d+ percent this week\.$/);
  });

  it('says it for the month when the month is chosen', () => {
    const result = observation(input({ period: 'month', data: data({ tasks: [task], occurrences: [tick('2026-12-03')] }) }));
    expect(result).toMatch(/percent this month\.$/);
  });

  it('notices higher completion on workout days', () => {
    // Even dates are workout days and every task on them is done; the others are not.
    const workoutDay = (date: string) => Number(date.slice(-2)) % 2 === 0;
    const { dates, tasks, occurrences } = history(workoutDay);
    const result = observation(
      input({ data: data({ tasks, occurrences, workoutLogs: dates.filter(workoutDay).map(workout) }) }),
    );
    expect(result).toBe('Routine completion is higher on workout days.');
  });

  it('does not compare with fewer than 14 days of planned tasks', () => {
    const workoutDay = (date: string) => Number(date.slice(-2)) % 2 === 0;
    const { dates, tasks, occurrences } = history(workoutDay, 12);
    const result = observation(
      input({ data: data({ tasks, occurrences, workoutLogs: dates.filter(workoutDay).map(workout) }) }),
    );
    expect(result).not.toMatch(/workout days/);
  });

  it('needs a ten point difference', () => {
    // Everything is done on every day, so the two groups are level.
    const { dates, tasks, occurrences } = history(() => true);
    const result = observation(
      input({ data: data({ tasks, occurrences, workoutLogs: dates.filter((_, i) => i % 2 === 0).map(workout) }) }),
    );
    expect(result).toMatch(/^Routine completion was 1\d\d percent|^Routine completion was \d+ percent/);
    expect(result).not.toMatch(/higher/);
  });

  it('notices lower completion on days after a slip', () => {
    const slips = ['2026-11-18', '2026-11-22', '2026-11-26', '2026-11-30'];
    const after = new Set(slips.map((date) => addDaysTo(date, 1)));
    const { tasks, occurrences } = history((date) => !after.has(date));
    const result = observation(
      input({
        features: ['routine', 'streak'],
        data: data({ tasks, occurrences, quitStart: '2026-11-01', quitLogs: slips.map((date) => quit(date, 'slip')) }),
      }),
    );
    expect(result).toBe('Routine completion is lower on days after a slip.');
  });

  it('keeps Streak out of the sentence while it is locked', () => {
    const slips = ['2026-11-18', '2026-11-22', '2026-11-26', '2026-11-30'];
    const after = new Set(slips.map((date) => addDaysTo(date, 1)));
    const { tasks, occurrences } = history((date) => !after.has(date));
    const result = observation(
      input({
        features: ['routine', 'streak'],
        streakVisible: false,
        data: data({ tasks, occurrences, quitStart: '2026-11-01', quitLogs: slips.map((date) => quit(date, 'slip')) }),
      }),
    );
    expect(result).toMatch(/^Routine completion was/);
  });

  it('skips sections of features that are off', () => {
    const workoutDay = (date: string) => Number(date.slice(-2)) % 2 === 0;
    const { dates, tasks, occurrences } = history(workoutDay);
    const result = observation(
      input({
        features: ['routine'],
        data: data({ tasks, occurrences, workoutLogs: dates.filter(workoutDay).map(workout) }),
      }),
    );
    expect(result).not.toMatch(/workout days/);
  });

  it('falls back to a workout fact, then a clean days fact', () => {
    expect(
      observation(input({ features: ['workout'], data: data({ workoutLogs: [workout('2026-12-03'), workout(TODAY)] }) })),
    ).toBe('You worked out on 2 days this week.');
    expect(
      observation(input({ features: ['streak'], data: data({ quitStart: '2026-12-01', quitLogs: [quit('2026-12-02', 'clean')] }) })),
    ).toBe('1 clean day this week.');
  });
});
