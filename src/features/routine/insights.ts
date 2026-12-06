import { periodWord, routineSummary, type InsightsProvider } from '@/domain/insights';

export const routineInsights: InsightsProvider = ({ data, dates, period }) => {
  const { rate, values } = routineSummary(data, dates);
  const word = periodWord(period);
  return {
    id: 'routine',
    title: 'Routine',
    value: rate === null ? 'No tasks' : `${rate}%`,
    caption: rate === null ? `Nothing was planned ${word}.` : `of planned tasks done ${word}`,
    values,
    max: 100,
    label: `Routine completion each day ${word}`,
  };
};
