import type { TimeString } from '@/domain/dates';

export const QUICK_PICKS: readonly { title: string; time: TimeString }[] = [
  { title: 'Wake up', time: '06:00' },
  { title: 'Drink water', time: '09:00' },
  { title: 'Exercise', time: '17:00' },
  { title: 'Study', time: '19:00' },
  { title: 'Sleep', time: '22:30' },
];
