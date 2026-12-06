import { periodWord, workoutSummary, type InsightsProvider } from '@/domain/insights';

export const workoutInsights: InsightsProvider = ({ data, dates, period }) => {
  const { days, values } = workoutSummary(data.workoutLogs, dates);
  const word = periodWord(period);
  return {
    id: 'workout',
    title: 'Workout',
    value: String(days),
    caption: `${days === 1 ? 'workout day' : 'workout days'} ${word}`,
    values,
    label: `Workout days added up ${word}`,
  };
};
