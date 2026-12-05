import { isTimeString, weekdayIndex, type DateString, type TimeString } from './dates';
import { EVERY_DAY_MASK, toggleWeekday } from './recurrence';
import type { Priority, RepeatType, Task } from './types';

export const TITLE_MAX = 80;

/** What the add and edit form holds. */
export type TaskDraft = {
  title: string;
  time: TimeString;
  repeatType: RepeatType;
  weekdaysMask: number;
  reminder: boolean;
  priority: Priority;
  note: string;
};

export function emptyDraft(time: TimeString, date: DateString): TaskDraft {
  return {
    title: '',
    time,
    repeatType: 'once',
    weekdaysMask: toggleWeekday(0, weekdayIndex(date)),
    reminder: false,
    priority: 'normal',
    note: '',
  };
}

/** The repeat choice of the last task added, offered again for the next one. */
export type RepeatChoice = { repeatType: RepeatType; weekdaysMask: number };

/**
 * The form for a new task. It repeats daily until another choice has been made.
 * A remembered "once" is on the day being looked at.
 */
export function newTaskDraft(
  time: TimeString,
  date: DateString,
  last: RepeatChoice | null,
): TaskDraft {
  const draft = emptyDraft(time, date);
  if (!last) return { ...draft, repeatType: 'daily' };
  const days = last.repeatType === 'weekdays' && (last.weekdaysMask & EVERY_DAY_MASK) !== 0;
  return {
    ...draft,
    repeatType: last.repeatType,
    weekdaysMask: days ? last.weekdaysMask & EVERY_DAY_MASK : draft.weekdaysMask,
  };
}

/** Reads a stored repeat choice. null means none was stored, or it cannot be read. */
export function parseRepeatChoice(raw: string | null): RepeatChoice | null {
  if (raw === null) return null;
  try {
    const value = JSON.parse(raw) as Partial<RepeatChoice> | null;
    const repeatType = value?.repeatType;
    const weekdaysMask = value?.weekdaysMask;
    if (repeatType !== 'once' && repeatType !== 'daily' && repeatType !== 'weekdays') return null;
    if (typeof weekdaysMask !== 'number' || !Number.isInteger(weekdaysMask)) return null;
    return { repeatType, weekdaysMask };
  } catch {
    return null;
  }
}

export function draftFromTask(task: Task, date: DateString): TaskDraft {
  return {
    title: task.title,
    time: task.time,
    repeatType: task.repeatType,
    weekdaysMask:
      task.repeatType === 'weekdays' ? task.weekdaysMask : toggleWeekday(0, weekdayIndex(date)),
    reminder: task.reminder,
    priority: task.priority,
    note: task.note ?? '',
  };
}

export function isDraftValid(draft: TaskDraft): boolean {
  const title = draft.title.trim();
  if (title.length === 0 || title.length > TITLE_MAX) return false;
  if (!isTimeString(draft.time)) return false;
  return draft.repeatType !== 'weekdays' || (draft.weekdaysMask & EVERY_DAY_MASK) !== 0;
}

function fields(draft: TaskDraft) {
  return {
    title: draft.title.trim(),
    note: draft.note.trim() || null,
    time: draft.time,
    repeatType: draft.repeatType,
    weekdaysMask: draft.repeatType === 'weekdays' ? draft.weekdaysMask & EVERY_DAY_MASK : 0,
    reminder: draft.reminder,
    priority: draft.priority,
  };
}

/** A new task made while looking at `date`. */
export function taskFromDraft(draft: TaskDraft, date: DateString, id: string, now: number): Task {
  return {
    id,
    ...fields(draft),
    oneTimeDate: draft.repeatType === 'once' ? date : null,
    startDate: date,
    endDate: null,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * An edited task. It keeps its id, so completion history stays with it. When the
 * repeat rule changes, the new rule starts today (or later), not in the past.
 */
export function applyDraft(
  task: Task,
  draft: TaskDraft,
  viewedDate: DateString,
  today: DateString,
  now: number,
): Task {
  const next = { ...task, ...fields(draft), updatedAt: now };
  const ruleChanged =
    next.repeatType !== task.repeatType || next.weekdaysMask !== task.weekdaysMask;
  if (!ruleChanged) return next;

  if (next.repeatType === 'once') {
    return { ...next, oneTimeDate: viewedDate, startDate: viewedDate, endDate: null };
  }
  const anchor = task.repeatType === 'once' ? (task.oneTimeDate ?? task.startDate) : task.startDate;
  return { ...next, oneTimeDate: null, startDate: anchor > today ? anchor : today };
}

/** A one-time copy for the "Move to today" action. */
export function copyForDate(task: Task, date: DateString, id: string, now: number): Task {
  return {
    ...task,
    id,
    repeatType: 'once',
    weekdaysMask: 0,
    oneTimeDate: date,
    startDate: date,
    endDate: null,
    createdAt: now,
    updatedAt: now,
  };
}
