import { carriedOver, groupByHour, itemsOn, occursOn, orderForDay, progressOf, progressText, templateItemsToAdd } from '../recurrence';
import { applyDraft, draftFromTask, emptyDraft, isDraftValid, newTaskDraft, parseRepeatChoice, taskFromDraft } from '../taskDraft';
import type { Task, TaskOccurrence, TemplateItem } from '../types';

// 2026-12-04 is a Friday.
const THU = '2026-12-03';
const FRI = '2026-12-04';
const SAT = '2026-12-05';

const task = (over: Partial<Task> = {}): Task => ({
  id: 'a',
  title: 'Read',
  note: null,
  time: '08:00',
  repeatType: 'daily',
  weekdaysMask: 0,
  oneTimeDate: null,
  startDate: THU,
  endDate: null,
  reminder: false,
  priority: 'normal',
  createdAt: 1,
  updatedAt: 1,
  ...over,
});

const once = (date: string, over: Partial<Task> = {}) =>
  task({ repeatType: 'once', oneTimeDate: date, startDate: date, ...over });

const row = (taskId: string, date: string, state: 'done' | 'dismissed'): TaskOccurrence => ({
  taskId,
  date,
  state,
  completedAt: state === 'done' ? 1 : null,
});

describe('occursOn', () => {
  it('matches a one-time task on its date only', () => {
    expect(occursOn(once(FRI), FRI)).toBe(true);
    expect(occursOn(once(FRI), SAT)).toBe(false);
  });

  it('bounds a daily task by its start and its last day', () => {
    const daily = task({ startDate: FRI, endDate: SAT });
    expect([THU, FRI, SAT, '2026-12-06'].map((d) => occursOn(daily, d))).toEqual([false, true, true, false]);
  });

  it('reads bit 0 as Monday', () => {
    const fridays = task({ repeatType: 'weekdays', weekdaysMask: 1 << 4 });
    expect(occursOn(fridays, FRI)).toBe(true);
    expect(occursOn(fridays, SAT)).toBe(false);
    const mondays = task({ repeatType: 'weekdays', weekdaysMask: 1 });
    expect(occursOn(mondays, '2026-12-07')).toBe(true);
  });
});

describe('a day', () => {
  it('hides dismissed items and keeps completed history', () => {
    const tasks = [task(), task({ id: 'b' }), once(THU, { id: 'c' })];
    const items = itemsOn(tasks, [row('a', FRI, 'dismissed'), row('c', FRI, 'done')], FRI);
    expect(items.map((i) => [i.task.id, i.done])).toEqual([['b', false], ['c', true]]);
  });

  it('orders by done, time, importance, then creation', () => {
    const tasks = [
      task({ id: 'done', time: '08:00' }),
      task({ id: 'late', time: '08:30' }),
      task({ id: 'newer', createdAt: 3 }),
      task({ id: 'older', createdAt: 2 }),
      task({ id: 'important', priority: 'important', createdAt: 9 }),
      task({ id: 'nine', time: '09:00' }),
    ];
    const groups = groupByHour(itemsOn(tasks, [row('done', FRI, 'done')], FRI));
    expect(groups.map((g) => g.hour)).toEqual([8, 9]);
    expect(groups[0]!.items.map((i) => i.task.id)).toEqual(['important', 'older', 'newer', 'late', 'done']);
  });

  it('counts progress without dismissed items', () => {
    const items = itemsOn([task(), task({ id: 'b' }), task({ id: 'c' })], [row('a', FRI, 'done'), row('b', FRI, 'dismissed')], FRI);
    expect(progressText(progressOf(items))).toBe('1 of 2 done');
  });
});

describe('carry-over', () => {
  it('brings back one-time tasks and recurring tasks that skip today', () => {
    const tasks = [
      once(THU, { id: 'once' }),
      task({ id: 'thursdays', repeatType: 'weekdays', weekdaysMask: 1 << 3 }),
      task({ id: 'daily' }),
      once('2026-12-02', { id: 'old' }),
      once(THU, { id: 'finished' }),
      once(THU, { id: 'dropped' }),
      task({ id: 'ended', endDate: THU }),
    ];
    const rows = [row('finished', THU, 'done'), row('dropped', THU, 'dismissed')];
    expect(carriedOver(tasks, rows, FRI).map((t) => t.id).sort()).toEqual(['once', 'thursdays']);
  });
});

describe('templates', () => {
  it('skips exact title and time duplicates', () => {
    const item = (id: string, title: string, time: string): TemplateItem => ({ id, templateId: 't', title, time, note: null, priority: 'normal', sortOrder: 0 });
    const added = templateItemsToAdd(
      [item('1', 'Read', '08:00'), item('2', 'Read', '09:00'), item('3', 'read', '08:00'), item('4', 'Read', '09:00')],
      [{ task: task(), done: false }],
    );
    expect(added.map((i) => i.id)).toEqual(['2', '3']);
  });
});

describe('task drafts', () => {
  it('needs a title of 1 to 80 characters and at least one selected day', () => {
    const draft = emptyDraft('09:00', FRI);
    expect(isDraftValid(draft)).toBe(false);
    expect(isDraftValid({ ...draft, title: '  Read  ' })).toBe(true);
    expect(isDraftValid({ ...draft, title: 'x'.repeat(81) })).toBe(false);
    expect(isDraftValid({ ...draft, title: 'Read', repeatType: 'weekdays', weekdaysMask: 0 })).toBe(false);
  });

  it('dates a one-time task on the viewed day', () => {
    const made = taskFromDraft({ ...emptyDraft('09:00', SAT), title: 'Run' }, SAT, 'id', 5);
    expect(made).toMatchObject({ oneTimeDate: SAT, startDate: SAT, note: null });
  });

  it('keeps the start date unless the repeat rule changes', () => {
    const existing = task({ startDate: '2026-11-01' });
    const draft = draftFromTask(existing, FRI);
    expect(applyDraft(existing, { ...draft, time: '10:00' }, FRI, FRI, 2).startDate).toBe('2026-11-01');
    expect(applyDraft(existing, { ...draft, repeatType: 'weekdays' }, THU, FRI, 2).startDate).toBe(FRI);
    expect(applyDraft(existing, { ...draft, repeatType: 'once' }, THU, FRI, 2)).toMatchObject({ oneTimeDate: THU, id: 'a' });
  });
});

describe('orderForDay', () => {
  it('lists the day by time with finished tasks last', () => {
    const items = [
      { task: task({ id: 'early', time: '06:00' }), done: true },
      { task: task({ id: 'late', time: '21:00' }), done: false },
      { task: task({ id: 'noon', time: '12:00' }), done: false },
    ];
    expect(orderForDay(items).map((item) => item.task.id)).toEqual(['noon', 'late', 'early']);
  });
});

describe('remembered repeat', () => {
  it('defaults a new task to daily the first time', () => {
    expect(newTaskDraft('09:00', FRI, null).repeatType).toBe('daily');
  });

  it('offers the last choice again, with its days', () => {
    const draft = newTaskDraft('09:00', FRI, { repeatType: 'weekdays', weekdaysMask: 0b0000101 });
    expect(draft).toMatchObject({ repeatType: 'weekdays', weekdaysMask: 0b0000101, title: '' });
  });

  it('keeps the viewed weekday ready when the last choice had no days', () => {
    const draft = newTaskDraft('09:00', FRI, { repeatType: 'once', weekdaysMask: 0 });
    expect(draft).toMatchObject({ repeatType: 'once', weekdaysMask: emptyDraft('09:00', FRI).weekdaysMask });
  });

  it('ignores a stored value it cannot read', () => {
    expect(parseRepeatChoice(null)).toBeNull();
    expect(parseRepeatChoice('not json')).toBeNull();
    expect(parseRepeatChoice('null')).toBeNull();
    expect(parseRepeatChoice('{"repeatType":"hourly","weekdaysMask":1}')).toBeNull();
    expect(parseRepeatChoice('{"repeatType":"daily","weekdaysMask":0}')).toEqual({ repeatType: 'daily', weekdaysMask: 0 });
  });
});
