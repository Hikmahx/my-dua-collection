/**
 * Bookkeeping for the future cloud sync (see "Sync" in DATA.md). Nothing here talks to a server: the app stamps what
 * the user changes (`updatedAt`), remembers what they deleted (a tombstone), and `winner` is the rule for two copies
 * that disagree. The sync step only has to call these.
 */

/** A dua or collection the user deleted. Kept so the server can be told, and so another device learns it is gone. */
export interface Tombstone {
  id: string
  /** ISO 8601, UTC. */
  deletedAt: string
}

/** An ISO date as a number to compare (milliseconds). A missing or unusable date is 0, the oldest. */
export const timeOf = (at: string | null | undefined): number => Date.parse(at ?? '') || 0

/** True when `at` is later than `since`. With no `since`, any usable date is. */
export const isAfter = (at: string | undefined, since: string | null): boolean => timeOf(at) > timeOf(since)

/** The time now, as the app writes every date: ISO 8601, UTC. */
export const nowIso = (): string => new Date().toISOString()

/** `value` when it is a usable date text, otherwise undefined. */
export const parseIso = (value: unknown): string | undefined =>
  typeof value === 'string' && value !== '' && !Number.isNaN(Date.parse(value)) ? value : undefined

/** Turns what was saved into valid tombstones: no id or date, or a second one for the same id, is dropped. */
export function parseTombstones(value: unknown): Tombstone[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const result: Tombstone[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const { id, deletedAt } = item as Record<string, unknown>
    const at = parseIso(deletedAt)
    if (typeof id !== 'string' || !id || !at || seen.has(id)) continue
    seen.add(id)
    result.push({ id, deletedAt: at })
  }
  return result
}

/** `list` plus a tombstone for each id. An id that already had one gets the new time. */
export const addTombstones = (list: readonly Tombstone[], ids: readonly string[], at: string): Tombstone[] => [
  ...list.filter((tombstone) => !ids.includes(tombstone.id)),
  ...ids.map((id) => ({ id, deletedAt: at })),
]

/** `list` without the tombstone of `id` (an item with that id exists again). */
export const dropTombstone = (list: readonly Tombstone[], id: string): Tombstone[] =>
  list.filter((tombstone) => tombstone.id !== id)

/** `list` without the tombstones made at or before `at`: the server has been told about them (a sync that began at `at`). */
export const clearSyncedTombstones = (list: readonly Tombstone[], at: string): Tombstone[] =>
  list.filter((tombstone) => isAfter(tombstone.deletedAt, at))

/**
 * The conflict rule: LAST WRITE WINS. When this device and the server both changed the same dua or collection, the
 * one with the later time is kept, whole (fields are never mixed). The time of a side is its `updatedAt`, or its
 * `deletedAt` when it deleted the item, so a delete that came after an edit wins and an edit that came after a delete
 * brings the item back. A missing time counts as the oldest, and on a tie the server wins.
 *
 * It only decides between two copies that both exist. An item only one side has is not a conflict: it is sent or
 * received. The favorites are one ordered list with one `favoritesUpdatedAt`, so the whole list is compared.
 */
export const winner = (localAt: string | undefined, remoteAt: string | undefined): 'local' | 'remote' =>
  timeOf(localAt) > timeOf(remoteAt) ? 'local' : 'remote'
