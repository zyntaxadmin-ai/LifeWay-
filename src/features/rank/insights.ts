import type { DateString } from '@/domain/dates';
import { PERIOD_DAYS, periodWord, type InsightsSection, type Period } from '@/domain/insights';
import { auraSeries, formatAura, type AuraState } from '@/domain/rank';

/** Aura is not a tracker, so Insights adds this section itself. */
export function auraSection(state: AuraState, dates: readonly DateString[], period: Period): InsightsSection {
  const values = auraSeries(state, dates);
  const word = periodWord(period);
  const change = (values.at(-1) ?? 0) - (values[0] ?? 0);
  const sign = change > 0 ? '+' : '';
  return {
    id: 'aura',
    title: 'Aura',
    value: formatAura(state.total),
    caption: `${sign}${formatAura(change)} ${word}`,
    values,
    label: `Aura at the end of each day, ${PERIOD_DAYS[period]} days`,
  };
}
