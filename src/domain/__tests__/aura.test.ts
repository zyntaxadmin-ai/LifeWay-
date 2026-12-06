import {
  applyCaps,
  computeEvents,
  dailyDeltas,
  diffEvents,
  POINTS,
  type AuraInput,
  type PointEvent,
} from '../aura';
import {
  auraSeries,
  DEMOTION_BUFFER,
  foldAura,
  formatAura,
  rankAfter,
  rankProgress,
  RANKS,
  toNextText,
} from '../rank';
import type { QuitLog, Task, TaskOccurrence, WorkoutLog } from '../types';

// 2026-12-04 is a Friday.
const D1 = '2026-12-01';
const D2 = '2026-12-02';
const D3 = '2026-12-03';
const TODAY = '2026-12-04';
const CREATED = new Date(2026, 10, 1, 12).getTime();

const task = (id: string, over: Partial<Task> = {}): Task => ({
  id,
  title: id,
  note: null,
  time: '08:00',
  repeatType: 'daily',
  weekdaysMask: 0,
  oneTimeDate: null,
  startDate: D1,
  endDate: null,
  reminder: false,
  priority: 'normal',
  createdAt: CREATED,
  updatedAt: CREATED,
  ...over,
});

const done = (taskId: string, date: string): TaskOccurrence => ({
  taskId,
  date,
  state: 'done',
  completedAt: 1,
});

const workout = (date: string, status: 'done' | 'rest' = 'done'): WorkoutLog => ({
  date,
  status,
  type: null,
  durationMin: null,
  note: null,
  createdAt: 1,
});

const quit = (date: string, status: 'clean' | 'slip'): QuitLog => ({
  date,
  status,
  timeOfDay: null,
  mood: null,
  trigger: null,
  place: null,
  note: null,
  createdAt: 1,
});

const input = (over: Partial<AuraInput> = {}): AuraInput => ({
  tasks: [],
  occurrences: [],
  workoutLogs: [],
  quitLogs: [],
  features: ['routine', 'workout', 'streak'],
  from: {},
  today: TODAY,
  ...over,
});

const total = (events: readonly PointEvent[], date?: string) =>
  events.filter((event) => !date || event.date === date).reduce((sum, e) => sum + e.delta, 0);

describe('aura events', () => {
  it('is empty with no data', () => {
    expect(computeEvents(input())).toEqual([]);
  });

  it('gives 10 for a task and 15 for an important one', () => {
    const events = computeEvents(
      input({
        tasks: [task('a', { repeatType: 'once', oneTimeDate: D1 }), task('b', { priority: 'important', startDate: D1, repeatType: 'once', oneTimeDate: D1 })],
        occurrences: [done('a', D1), done('b', D1)],
      }),
    );
    expect(total(events, D1)).toBe(POINTS.task + POINTS.importantTask);
  });

  it('charges a missed task only after the day has closed', () => {
    const tasks = [task('a', { startDate: D3 }), task('b', { startDate: D3, priority: 'important' })];
    const events = computeEvents(input({ tasks, today: D3 }));
    expect(events.filter((event) => event.date === D3)).toEqual([]);
    const later = computeEvents(input({ tasks, today: TODAY }));
    expect(total(later, D3)).toBe(POINTS.taskMissed + POINTS.importantTaskMissed);
    expect(total(later, TODAY)).toBe(0);
  });

  it('reverses points when a task is ticked off again', () => {
    const tasks = [task('a', { startDate: D3 })];
    const ticked = computeEvents(input({ tasks, occurrences: [done('a', D3)] }));
    const unticked = computeEvents(input({ tasks }));
    expect(total(ticked, D3)).toBe(10);
    expect(total(unticked, D3)).toBe(-5);
  });

  it('never charges a day without planned tasks', () => {
    const events = computeEvents(
      input({ tasks: [task('a', { repeatType: 'weekdays', weekdaysMask: 0b0000001, startDate: D1 })] }),
    );
    // Only Mondays count, and none of the closed days here is a Monday.
    expect(events.filter((event) => event.delta < 0)).toEqual([]);
  });

  it('does not charge for a task made after its day', () => {
    const late = new Date(2026, 11, 4, 9).getTime();
    const events = computeEvents(
      input({ tasks: [task('a', { repeatType: 'once', oneTimeDate: D2, startDate: D2, createdAt: late })] }),
    );
    expect(events).toEqual([]);
  });

  it('does not charge for a dismissed task', () => {
    const dismissed: TaskOccurrence = { taskId: 'a', date: D3, state: 'dismissed', completedAt: null };
    const events = computeEvents(
      input({ tasks: [task('a', { repeatType: 'once', oneTimeDate: D3, startDate: D3 })], occurrences: [dismissed] }),
    );
    expect(events).toEqual([]);
  });

  it('charges nothing when Routine is off or was switched on later', () => {
    const tasks = [task('a', { startDate: D1 })];
    expect(computeEvents(input({ tasks, features: ['workout'] }))).toEqual([]);
    const from = computeEvents(input({ tasks, from: { routine: D3 } }));
    expect(from.filter((event) => event.date < D3)).toEqual([]);
    expect(total(from, D3)).toBe(-5);
  });

  it('gives 20 for a workout and 0 for a rest day', () => {
    const events = computeEvents(input({ workoutLogs: [workout(D1), workout(D2, 'rest')] }));
    expect(total(events, D1)).toBe(20);
    expect(total(events, D2)).toBe(0);
  });

  it('charges 10 for a closed day without a workout, only after the first log', () => {
    const events = computeEvents(input({ workoutLogs: [workout(D1)] }));
    expect(total(events, D1)).toBe(20);
    expect(total(events, D2)).toBe(-10);
    expect(total(events, D3)).toBe(-10);
    // Today is still open.
    expect(total(events, TODAY)).toBe(0);
    expect(computeEvents(input({ workoutLogs: [workout(D1)], features: ['routine'] })).filter((e) => e.delta < 0)).toEqual([]);
  });

  it('gives 15 for a clean day and takes 5 for a slip, never more', () => {
    const events = computeEvents(input({ quitLogs: [quit(D1, 'clean'), quit(D2, 'slip')] }));
    expect(total(events, D1)).toBe(15);
    expect(total(events, D2)).toBe(-5);
  });

  it('counts a slip even when Streak is off, because it was logged', () => {
    const events = computeEvents(input({ quitLogs: [quit(D1, 'slip')], features: ['routine'] }));
    expect(total(events, D1)).toBe(-5);
  });
});

describe('daily caps', () => {
  const event = (source: PointEvent['source'], ref: string, delta: number): PointEvent => ({
    date: D1,
    source,
    ref,
    delta,
  });

  it('keeps gains at 60 and losses at 30', () => {
    const gains = Array.from({ length: 8 }, (_, index) => event('task', `t${index}`, 10));
    expect(total(applyCaps(gains))).toBe(60);
    const losses = Array.from({ length: 5 }, (_, index) => event('task_missed', `t${index}`, -10));
    expect(total(applyCaps(losses))).toBe(-30);
  });

  it('trims in a fixed order and keeps gains and losses apart', () => {
    const events = [
      event('task', 'b', 15),
      event('task', 'a', 15),
      event('workout', '', 20),
      event('clean', '', 15),
      event('slip', '', -5),
      event('task_missed', 'x', -10),
    ];
    const first = applyCaps(events);
    const second = applyCaps([...events].reverse());
    expect(first).toEqual(second);
    expect(total(first)).toBe(60 - 15);
    // The last gain that fits is cut down to what is left under the cap.
    expect(first.find((e) => e.source === 'task' && e.ref === 'b')?.delta).toBe(10);
  });

  it('applies the cap inside computeEvents', () => {
    const tasks = Array.from({ length: 10 }, (_, index) => task(`t${index}`, { repeatType: 'once', oneTimeDate: D1, startDate: D1 }));
    const events = computeEvents(
      input({ tasks, occurrences: tasks.map((t) => done(t.id, D1)) }),
    );
    expect(total(events, D1)).toBe(60);
  });
});

describe('event storage diff', () => {
  const a: PointEvent = { date: D1, source: 'task', ref: 'a', delta: 10 };
  const b: PointEvent = { date: D1, source: 'workout', ref: '', delta: 20 };

  it('is empty when nothing changed, so settling twice never double counts', () => {
    expect(diffEvents([a, b], [a, b])).toEqual({ insert: [], update: [], remove: [] });
  });

  it('lists inserts, updates and removals', () => {
    const changed = { ...a, delta: 15 };
    const added: PointEvent = { date: D2, source: 'clean', ref: '', delta: 15 };
    expect(diffEvents([a, b], [changed, added])).toEqual({
      insert: [added],
      update: [changed],
      remove: [b],
    });
  });
});

describe('rank', () => {
  const at = (index: number) => RANKS[index]!.threshold;

  it('promotes at a threshold', () => {
    expect(rankAfter(0, 299)).toBe(0);
    expect(rankAfter(0, 300)).toBe(1);
    expect(rankAfter(0, at(9))).toBe(9);
    expect(rankAfter(9, 99999)).toBe(9);
  });

  it('keeps a rank inside the buffer and drops it below', () => {
    expect(rankAfter(1, at(1) - DEMOTION_BUFFER)).toBe(1);
    expect(rankAfter(1, at(1) - DEMOTION_BUFFER - 1)).toBe(0);
    expect(rankAfter(3, at(3) - 10)).toBe(3);
  });

  it('can drop more than one rank at once', () => {
    expect(rankAfter(3, 100)).toBe(0);
  });

  it('never drops below the first rank', () => {
    expect(rankAfter(0, 0)).toBe(0);
  });

  it('floors the total at zero and keeps the rank rules over time', () => {
    const state = foldAura([
      { date: D1, delta: 320 },
      { date: D2, delta: -60 },
      { date: D3, delta: -40 },
      { date: TODAY, delta: -400 },
    ]);
    expect(state.days.map((day) => [day.total, day.rank])).toEqual([
      [320, 1],
      [260, 1],
      [220, 0],
      [0, 0],
    ]);
    expect(state.total).toBe(0);
  });

  it('orders days by date before it adds them', () => {
    const state = foldAura([
      { date: TODAY, delta: -30 },
      { date: D1, delta: 20 },
    ]);
    expect(state.total).toBe(0);
  });

  it('reads the total at the end of each date', () => {
    const state = foldAura([
      { date: D2, delta: 50 },
      { date: TODAY, delta: 10 },
    ]);
    expect(auraSeries(state, [D1, D2, D3, TODAY])).toEqual([0, 50, 50, 60]);
  });

  it('reports progress and the text under the card', () => {
    const progress = rankProgress(1240, 2);
    expect(progress.name).toBe('Master');
    expect(progress.toNext).toBe(260);
    expect(toNextText(progress)).toBe('260 to Grand Master');
    expect(progress.fraction).toBeCloseTo((1240 - 800) / 700);
    expect(toNextText(rankProgress(20000, 9))).toBe('Highest rank reached');
    expect(rankProgress(20000, 9).fraction).toBe(1);
  });

  it('never shows negative progress inside the demotion buffer', () => {
    expect(rankProgress(280, 1).fraction).toBe(0);
  });

  it('formats thousands', () => {
    expect(formatAura(0)).toBe('0');
    expect(formatAura(1500)).toBe('1,500');
    expect(formatAura(15000)).toBe('15,000');
  });

  it('sums events into days', () => {
    expect(
      dailyDeltas([
        { date: D1, delta: 10 },
        { date: D1, delta: -5 },
        { date: D2, delta: 3 },
      ]),
    ).toEqual([
      { date: D1, delta: 5 },
      { date: D2, delta: 3 },
    ]);
  });
});
