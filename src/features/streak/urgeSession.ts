import { getDatabase } from '@/db/client';
import { readActiveUrge, writeActiveUrge } from '@/db/repositories/quitRepository';
import { isStale, startUrge, type UrgeSession } from '@/domain/urge';
import { mutate } from '@/store/mutate';

export async function loadActiveUrge(): Promise<UrgeSession | null> {
  const session = await readActiveUrge(await getDatabase());
  return session && !isStale(session, Date.now()) ? session : null;
}

export const saveUrge = (session: UrgeSession) => mutate((db) => writeActiveUrge(db, session));

export const endUrge = () => mutate((db) => writeActiveUrge(db, null));

/** The session left open, or a new one. */
export async function openUrge(): Promise<UrgeSession> {
  const active = await loadActiveUrge();
  if (active) return active;
  const session = startUrge(Date.now());
  await saveUrge(session);
  return session;
}
