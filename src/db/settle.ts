import { computeEvents, dailyDeltas, diffEvents } from '@/domain/aura';
import type { DateString } from '@/domain/dates';
import { foldAura, type AuraState } from '@/domain/rank';

import {
  applyEventDiff,
  listPointEvents,
  readAuraFrom,
  readRankSeen,
  writeRankSeen,
} from './repositories/auraRepository';
import { readSettings } from './repositories/settingsRepository';
import { listOccurrences, listTasks } from './repositories/tasksRepository';
import { listQuitLogs } from './repositories/quitRepository';
import { listWorkoutLogs } from './repositories/workoutRepository';
import type { Database } from './types';

export type Settlement = {
  state: AuraState;
  /** The rank is higher than the one last shown. */
  rankedUp: boolean;
};

/**
 * Works out every point event from the logs and brings the ledger to match.
 * Running it again with the same data changes nothing, and a changed log, such
 * as an undone tick, changes only its own events.
 *
 * `announce` false marks the current rank as seen, for an import or a reset.
 */
export async function settleAura(
  db: Database,
  today: DateString,
  makeId: () => string,
  announce = true,
): Promise<Settlement> {
  const [settings, tasks, occurrences, workoutLogs, quitLogs, from, stored] = await Promise.all([
    readSettings(db),
    listTasks(db),
    listOccurrences(db, '0000-01-01', '9999-12-31'),
    listWorkoutLogs(db),
    listQuitLogs(db),
    readAuraFrom(db),
    listPointEvents(db),
  ]);

  const wanted = computeEvents({
    tasks,
    occurrences,
    workoutLogs,
    quitLogs,
    features: settings.features_enabled,
    from,
    today,
  });
  await applyEventDiff(db, diffEvents(stored, wanted), makeId, Date.now());

  const state = foldAura(dailyDeltas(wanted));
  const seen = await readRankSeen(db);
  if (seen !== state.rank) await writeRankSeen(db, state.rank);
  return { state, rankedUp: announce && state.rank > seen };
}
