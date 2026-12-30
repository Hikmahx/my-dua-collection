import { dropTombstone, isAfter, winner, type Tombstone } from '@/lib/sync-meta'

/**
 * Whether this device's copy stays. Only a change made after the sync began can: everything older was just sent, so
 * the server's answer is the true one (whatever the phone's clock says).
 */
export const keepsLocal = (localAt: string | undefined, remoteAt: string, startedAt: string): boolean =>
  isAfter(localAt, startedAt) && winner(localAt, remoteAt) === 'local'

/**
 * The duas or collections of this device with the server's changes applied. With `replace` (the first download),
 * whatever the server does not have is dropped, unless it changed after the sync began.
 */
export function mergeDownloaded<T extends { id: string; updatedAt?: string }>(
  local: { items: readonly T[]; deleted: readonly Tombstone[] },
  server: { changed: readonly T[]; deleted: readonly Tombstone[]; replace: boolean },
  startedAt: string,
): { items: T[]; deleted: Tombstone[] } {
  const items = new Map(local.items.map((item) => [item.id, item]))
  let deleted = [...local.deleted]

  for (const remote of server.changed) {
    const localAt = items.get(remote.id)?.updatedAt ?? deleted.find(({ id }) => id === remote.id)?.deletedAt
    if (keepsLocal(localAt, remote.updatedAt ?? '', startedAt)) continue
    items.set(remote.id, remote)
    deleted = dropTombstone(deleted, remote.id)
  }
  for (const { id, deletedAt } of server.deleted) {
    if (!keepsLocal(items.get(id)?.updatedAt, deletedAt, startedAt)) items.delete(id)
  }
  if (server.replace) {
    const onServer = new Set(server.changed.map(({ id }) => id))
    for (const { id, updatedAt } of items.values()) {
      if (!onServer.has(id) && !isAfter(updatedAt, startedAt)) items.delete(id)
    }
  }
  return { items: [...items.values()], deleted }
}

/** The ids of duas a download removed: ones that were here before it, or that the server lists as deleted. */
export function getRemovedIds(
  before: readonly { id: string }[],
  deleted: readonly Tombstone[],
  after: readonly { id: string }[],
): string[] {
  const kept = new Set(after.map(({ id }) => id))
  return [...new Set([...before, ...deleted].map(({ id }) => id))].filter((id) => !kept.has(id))
}
