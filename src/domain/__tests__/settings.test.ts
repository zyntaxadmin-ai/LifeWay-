import { DEFAULT_SETTINGS, parseSettings, serializeSetting, withFeature } from '../settings';

describe('settings', () => {
  it('uses defaults for an empty database', () => {
    expect(parseSettings([])).toEqual(DEFAULT_SETTINGS);
  });

  it('reads back what it writes', () => {
    const rows = Object.entries({ ...DEFAULT_SETTINGS, onboarded: true, last_backup_at: 1000 }).map(
      ([key, value]) => ({ key, value: serializeSetting(value) }),
    );
    expect(parseSettings(rows)).toEqual({
      ...DEFAULT_SETTINGS,
      onboarded: true,
      last_backup_at: 1000,
    });
  });

  it('ignores unknown keys and unreadable values', () => {
    const parsed = parseSettings([
      { key: 'weekly_workout_goal', value: '9' },
      { key: 'theme', value: 'purple' },
      { key: 'review_time', value: 'late' },
      { key: 'features_enabled', value: '[]' },
      { key: 'toString', value: '1' },
    ]);
    expect(parsed).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps at least one feature on', () => {
    expect(withFeature(['routine', 'streak'], 'routine', false)).toEqual(['streak']);
    expect(withFeature(['streak'], 'streak', false)).toEqual(['streak']);
    expect(withFeature(['streak'], 'routine', true)).toEqual(['routine', 'streak']);
  });
});
