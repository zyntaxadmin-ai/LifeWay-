let queue: Promise<unknown> = Promise.resolve();

/**
 * Runs writes one after another. SQLite has one connection, so two
 * transactions started close together would otherwise collide.
 */
export function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}
