import { writeLastRepeat } from '@/db/repositories/settingsRepository';
import {
  clearOccurrence,
  endTaskFrom,
  insertTask,
  moveToToday,
  removeOnceTask,
  setOccurrence,
  updateTask,
} from '@/db/repositories/tasksRepository';
import type { DateString } from '@/domain/dates';
import { applyDraft, taskFromDraft, type TaskDraft } from '@/domain/taskDraft';
import type { Task } from '@/domain/types';
import { mutate } from '@/store/mutate';
import { useUiStore } from '@/store/uiStore';
import { newId } from '@/utils/id';

export const addTask = (draft: TaskDraft, date: DateString) =>
  mutate(async (db) => {
    await insertTask(db, taskFromDraft(draft, date, newId(), Date.now()));
    await writeLastRepeat(db, draft);
  });

export const editTask = (task: Task, draft: TaskDraft, date: DateString) =>
  mutate((db) =>
    updateTask(db, applyDraft(task, draft, date, useUiStore.getState().today, Date.now())),
  );

export const toggleTask = (task: Task, date: DateString, done: boolean) =>
  mutate((db) =>
    done
      ? setOccurrence(db, task.id, date, 'done', Date.now())
      : clearOccurrence(db, task.id, date),
  );

export const dismissOccurrence = (task: Task, date: DateString) =>
  mutate((db) => setOccurrence(db, task.id, date, 'dismissed', Date.now()));

export const deleteFromDate = (task: Task, date: DateString) =>
  mutate((db) => endTaskFrom(db, task, date, useUiStore.getState().today, Date.now()));

export const deleteOnceTask = (task: Task, date: DateString) =>
  mutate((db) => removeOnceTask(db, task.id, date));

export const carryToToday = (task: Task) =>
  mutate((db) => moveToToday(db, task, useUiStore.getState().today, newId(), Date.now()));
