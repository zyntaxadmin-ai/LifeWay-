import { useRouter } from 'expo-router';

import { LockScreen } from '@/features/lock/LockScreen';
import { useLockStore } from '@/store/lockStore';

/** The unlock screen for the Streak tab. The app lock is a cover in the root layout. */
export default function LockRoute() {
  const router = useRouter();
  return (
    <LockScreen
      title="Unlock Streak"
      onUnlocked={() => {
        useLockStore.getState().openStreak();
        router.back();
      }}
      onCancel={() => router.back()}
    />
  );
}
