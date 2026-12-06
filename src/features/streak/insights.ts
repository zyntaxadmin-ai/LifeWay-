import { cleanSummary, periodWord, type InsightsProvider } from '@/domain/insights';

export const streakInsights: InsightsProvider = ({ data, dates, today, period }) => {
  const { cleanDays, streak, values } = cleanSummary(data.quitLogs, data.quitStart, dates, today);
  const word = periodWord(period);
  return {
    id: 'streak',
    title: 'Streak',
    value: String(cleanDays),
    caption: `clean ${cleanDays === 1 ? 'day' : 'days'} ${word}. Current streak: ${streak}.`,
    values,
    label: `Clean streak each day ${word}`,
  };
};
