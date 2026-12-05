import { addDaysTo, weekdayIndex, type DateString } from './dates';
import type { Task, TaskOccurrence, TemplateItem } from './types';

/** A task as it stands on one date. Dismissed occurrences are never listed. */
export type DayItem = { task: Task; done: boolean };

export type HourGroup = { hour: number; items: DayItem[] };

export type Progress = { done: number; total: number };

export const EVERY_DAY_MASK = 0b1111111;

export function hasWeekday(mask: number, weekday: number): boolean {
  return (mask & (1 << weekday)) !== 0;
}

export function toggleWeekday(mask: number, weekday: number): number {
  return mask ^ (1 << weekday);
}

/** Whether the repeat rule puts the task on a date. `endDate` is the last day it occurs. */
export function occursOn(task: Task, date: DateString): boolean {
  if (task.repeatType === 'once') return task.oneTimeDate === date;
  if (date < task.startDate) return false;
  if (task.endDate !== null && date > task.endDate) return false;
  return task.repeatType === 'daily' || hasWeekday(task.weekdaysMask, weekdayIndex(date));
}

function statesOn(occurrences: readonly TaskOccurrence[], date: DateString) {
  return new Map(
    occurrences.filter((row) => row.date === date).map((row) => [row.taskId, row.state]),
  );
}

/**
 * Everything on a date. A completed task stays listed even when a later edit
 * means its rule no longer covers that date, so history is not lost.
 */
export function itemsOn(
  tasks: readonly Task[],
  occurrences: readonly TaskOccurrence[],
  date: DateString,
): DayItem[] {
  const states = statesOn(occurrences, date);
  const items: DayItem[] = [];
  for (const task of tasks) {
    const state = states.get(task.id);
    if (state === 'dismissed') continue;
    if (state === 'done' || occursOn(task, date)) {
      items.push({ task, done: state === 'done' });
    }
  }
  return items;
}

function compareItems(a: DayItem, b: DayItem): number {
  if (a.done !== b.done) return a.done ? 1 : -1;
  if (a.task.time !== b.task.time) return a.task.time < b.task.time ? -1 : 1;
  if (a.task.priority !== b.task.priority) return a.task.priority === 'important' ? -1 : 1;
  if (a.task.createdAt !== b.task.createdAt) return a.task.createdAt - b.task.createdAt;
  return a.task.id < b.task.id ? -1 : a.task.id > b.task.id ? 1 : 0;
}

export function groupByHour(items: readonly DayItem[]): HourGroup[] {
  const groups = new Map<number, DayItem[]>();
  for (const item of items) {
    const hour = Number(item.task.time.slice(0, 2));
    const group = groups.get(hour);
    if (group) group.push(item);
    else groups.set(hour, [item]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a - b)
    .map(([hour, group]) => ({ hour, items: group.sort(compareItems) }));
}

/** The whole day in one list: unfinished first, each part by time. */
export function orderForDay(items: readonly DayItem[]): DayItem[] {
  return [...items].sort(compareItems);
}

export function progressOf(items: readonly DayItem[]): Progress {
  return { done: items.filter((item) => item.done).length, total: items.length };
}

export function progressText({ done, total }: Progress): string {
  return `${done} of ${total} done`;
}

/**
 * Unfinished items of yesterday that today does not already cover. A recurring
 * task that has ended was removed on purpose, so it is not brought back.
 */
export function carriedOver(
  tasks: readonly Task[],
  occurrences: readonly TaskOccurrence[],
  today: DateString,
): Task[] {
  const yesterday = addDaysTo(today, -1);
  const handled = statesOn(occurrences, yesterday);
  return tasks
    .filter((task) => {
      if (handled.has(task.id) || !occursOn(task, yesterday)) return false;
      if (task.repeatType === 'once') return true;
      if (task.endDate !== null && task.endDate < today) return false;
      return !occursOn(task, today);
    })
    .sort((a, b) => compareItems({ task: a, done: false }, { task: b, done: false }));
}

/** Template items that are not on the day yet, judged by exact title and time. */
export function templateItemsToAdd(
  templateItems: readonly TemplateItem[],
  dayItems: readonly DayItem[],
): TemplateItem[] {
  const key = (entry: { title: string; time: string }) => `${entry.time} ${entry.title}`;
  const taken = new Set(dayItems.map((item) => key(item.task)));
  return templateItems.filter((item) => {
    if (taken.has(key(item))) return false;
    taken.add(key(item));
    return true;
  });
}
