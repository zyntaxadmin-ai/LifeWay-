import { isDateString, isTimeString, type TimeFormat, type TimeString, type WeekStart } from './dates';
import type { FeatureId } from './types';

export const ALL_FEATURES: readonly FeatureId[] = ['routine', 'workout', 'streak'];

export type ThemePreference = 'light' | 'dark' | 'system';
export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type Settings = {
  onboarded: boolean;
  features_enabled: FeatureId[];
  theme: ThemePreference;
  week_start: WeekStart;
  time_format: TimeFormat;
  weekly_workout_goal: number;
  focus_default_minutes: number;
  review_enabled: boolean;
  review_time: TimeString;
  notif_routine: boolean;
  notif_workout: boolean;
  notif_streak: boolean;
  workout_reminder_time: TimeString;
  streak_reminder_time: TimeString;
  notif_backup: boolean;
  backup_day: Weekday;
  backup_time: TimeString;
  last_backup_at: number | null;
  quiet_start: TimeString;
  quiet_end: TimeString;
  lock_enabled: boolean;
  biometric_enabled: boolean;
  streak_lock_enabled: boolean;
  hide_in_recents: boolean;
  last_seen_date: string | null;
};

export type SettingKey = keyof Settings;

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  features_enabled: [...ALL_FEATURES],
  theme: 'system',
  week_start: 'mon',
  time_format: '12',
  weekly_workout_goal: 5,
  focus_default_minutes: 25,
  review_enabled: false,
  review_time: '21:30',
  notif_routine: true,
  notif_workout: false,
  notif_streak: false,
  workout_reminder_time: '20:00',
  streak_reminder_time: '21:00',
  notif_backup: true,
  backup_day: 'sun',
  backup_time: '10:00',
  last_backup_at: null,
  quiet_start: '22:00',
  quiet_end: '07:00',
  lock_enabled: false,
  biometric_enabled: false,
  streak_lock_enabled: false,
  hide_in_recents: true,
  last_seen_date: null,
};

type Parser<T> = (raw: string) => T | undefined;

const bool: Parser<boolean> = (raw) => (raw === '1' ? true : raw === '0' ? false : undefined);
const time: Parser<TimeString> = (raw) => (isTimeString(raw) ? raw : undefined);
const oneOf =
  <T extends string>(...options: T[]): Parser<T> =>
  (raw) =>
    options.find((option) => option === raw);
const integer =
  (min: number, max: number): Parser<number> =>
  (raw) => {
    const value = Number(raw);
    return raw !== '' && Number.isInteger(value) && value >= min && value <= max ? value : undefined;
  };

const features: Parser<FeatureId[]> = (raw) => {
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return undefined;
    const known = ALL_FEATURES.filter((id) => value.includes(id));
    return known.length > 0 ? known : undefined;
  } catch {
    return undefined;
  }
};

const parsers: { [K in SettingKey]: Parser<Settings[K]> } = {
  onboarded: bool,
  features_enabled: features,
  theme: oneOf<ThemePreference>('light', 'dark', 'system'),
  week_start: oneOf<WeekStart>('mon', 'sun', 'sat'),
  time_format: oneOf<TimeFormat>('12', '24'),
  weekly_workout_goal: integer(1, 7),
  focus_default_minutes: integer(5, 120),
  review_enabled: bool,
  review_time: time,
  notif_routine: bool,
  notif_workout: bool,
  notif_streak: bool,
  workout_reminder_time: time,
  streak_reminder_time: time,
  notif_backup: bool,
  backup_day: oneOf<Weekday>('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'),
  backup_time: time,
  last_backup_at: integer(0, Number.MAX_SAFE_INTEGER),
  quiet_start: time,
  quiet_end: time,
  lock_enabled: bool,
  biometric_enabled: bool,
  streak_lock_enabled: bool,
  hide_in_recents: bool,
  last_seen_date: (raw) => (isDateString(raw) ? raw : undefined),
};

/** Builds settings from stored rows. Missing or unreadable values fall back to defaults. */
export function parseSettings(rows: readonly { key: string; value: string | null }[]): Settings {
  const result: Settings = { ...DEFAULT_SETTINGS, features_enabled: [...ALL_FEATURES] };
  for (const { key, value } of rows) {
    if (value === null || !Object.prototype.hasOwnProperty.call(parsers, key)) continue;
    const parsed = parsers[key as SettingKey](value);
    if (parsed !== undefined) {
      Object.assign(result, { [key]: parsed });
    }
  }
  return result;
}

/** The stored text for a value. null means the row should hold no value. */
export function serializeSetting<K extends SettingKey>(value: Settings[K]): string | null {
  if (value === null) return null;
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (Array.isArray(value)) return JSON.stringify(value);
  return String(value);
}

/** Turns a feature on or off. At least one feature always stays on. */
export function withFeature(
  current: readonly FeatureId[],
  feature: FeatureId,
  enabled: boolean,
): FeatureId[] {
  const next = ALL_FEATURES.filter((id) => (id === feature ? enabled : current.includes(id)));
  return next.length > 0 ? next : [...current];
}
