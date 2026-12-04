import type { DateString, TimeString } from './dates';

export type FeatureId = 'routine' | 'workout' | 'streak';

export type RepeatType = 'once' | 'daily' | 'weekdays';
export type Priority = 'normal' | 'important';
export type OccurrenceState = 'done' | 'dismissed';

export type Task = {
  id: string;
  title: string;
  note: string | null;
  time: TimeString;
  repeatType: RepeatType;
  /** Bit 0 is Monday, bit 6 is Sunday. */
  weekdaysMask: number;
  oneTimeDate: DateString | null;
  startDate: DateString;
  endDate: DateString | null;
  reminder: boolean;
  priority: Priority;
  createdAt: number;
  updatedAt: number;
};

export type TaskOccurrence = {
  taskId: string;
  date: DateString;
  state: OccurrenceState;
  completedAt: number | null;
};

export type Template = { id: string; name: string; sortOrder: number };

export type TemplateItem = {
  id: string;
  templateId: string;
  title: string;
  time: TimeString;
  note: string | null;
  priority: Priority;
  sortOrder: number;
};

export type DayReview = {
  date: DateString;
  noteWell: string;
  noteFix: string;
  tasksDone: number;
  tasksTotal: number;
  createdAt: number;
};

export type FocusSession = {
  id: string;
  taskId: string | null;
  date: DateString;
  plannedSeconds: number;
  actualSeconds: number;
  completed: boolean;
  startedAt: number;
};

export type WorkoutType = 'gym' | 'run' | 'home' | 'sports';

export type WorkoutLog = {
  date: DateString;
  status: 'done' | 'rest';
  type: WorkoutType | null;
  durationMin: number | null;
  note: string | null;
  createdAt: number;
};

export type QuitHabit = {
  name: string | null;
  displayName: string | null;
  nameHidden: boolean;
  trackingStartDate: DateString;
};

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'late_night';

export type QuitLog = {
  date: DateString;
  status: 'clean' | 'slip';
  timeOfDay: TimeOfDay | null;
  mood: string | null;
  trigger: string | null;
  place: string | null;
  note: string | null;
  createdAt: number;
};

export type ReplacementAction = { id: string; text: string; sortOrder: number };
