import { STARTER_LIST_DATE } from '@/constants/journal'
import { toDuaRecords, toListRecords } from '@/lib/journal-sync'
import type { LibrarySnapshot } from '@/lib/sync-api'
import { isAfter, type Tombstone } from '@/lib/sync-meta'

/** The most one `POST /library/batch` takes. */
export const MAX_BATCH_OPERATIONS = 100
export const MAX_BATCH_BYTES = 1_000_000

type ItemType = 'dua' | 'collection' | 'journalList' | 'journalDua'

/** One change, in the shape `POST /library/batch` takes. */
export type SyncOperation =
  | { op: 'put'; type: ItemType; id: string; data: object }
  | { op: 'put'; type: 'favorites' | 'journalOrder'; data: object }
  | { op: 'delete'; type: ItemType; id: string; deletedAt: string }

/**
 * What changed after `since` (the start of the last sync; null sends everything, the untouched starter lists too),
 * and every deletion not yet sent. `wholeJournal` sends the journal in full, except untouched starter lists, for
 * someone who synced before the journal did. Lists still waiting for room are sent every time, with their duas.
 * Deletions go first, so the name of a deleted collection is free again before a new
 * collection takes it. Journal lists go before their duas.
 */
export function toOperations(snapshot: LibrarySnapshot, since: string | null, wholeJournal = false): SyncOperation[] {
  const { duas, collections, favoriteIds, favoritesUpdatedAt, deletedDuas, deletedCollections, journal } = snapshot
  const changed = (at: string | undefined) => since === null || isAfter(at, since)
  const deletes = (type: ItemType, tombstones: Tombstone[]): SyncOperation[] =>
    tombstones.map((tombstone) => ({ op: 'delete', type, ...tombstone }))
  const journalChanged = (at: string | undefined) => (wholeJournal ? at !== STARTER_LIST_DATE : changed(at))
  const waiting = new Set(journal.unsyncedListIds)
  const toPuts = (type: ItemType, items: { id: string }[]): SyncOperation[] =>
    items.map((item) => ({ op: 'put', type, id: item.id, data: item }))
  const puts = (type: ItemType, items: { id: string; updatedAt?: string }[]) =>
    toPuts(type, items.filter((item) => changed(item.updatedAt)))
  /** An order (of the favorites, or of the journal lists) is sent only once the user has made one. */
  const order = (type: 'favorites' | 'journalOrder', updatedAt: string | undefined, ids: object): SyncOperation[] =>
    updatedAt && (type === 'journalOrder' ? journalChanged(updatedAt) : changed(updatedAt)) ? [{ op: 'put', type, data: { ...ids, updatedAt } }] : []

  return [
    ...deletes('collection', deletedCollections),
    ...deletes('dua', deletedDuas),
    ...deletes('journalList', journal.deletedLists),
    ...deletes('journalDua', journal.deletedDuas),
    ...puts('dua', duas),
    ...puts('collection', collections),
    ...order('favorites', favoritesUpdatedAt, { duaIds: favoriteIds }),
    ...toPuts('journalList', toListRecords(journal.lists).filter((list) => waiting.has(list.id) || journalChanged(list.updatedAt))),
    ...toPuts('journalDua', toDuaRecords(journal.lists).filter((dua) => waiting.has(dua.listId) || journalChanged(dua.updatedAt))),
    ...order('journalOrder', journal.orderUpdatedAt, { listIds: journal.lists.map((list) => list.id) }),
  ]
}

/** How many bytes `text` takes when sent (UTF-8). Arabic letters take two each. */
export function utf8Length(text: string): number {
  let bytes = 0
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4
  }
  return bytes
}

/** Splits the changes, in order, so that each request body `{ operations }` stays within both limits. */
export function toBatches(operations: SyncOperation[]): SyncOperation[][] {
  const emptyBody = utf8Length(JSON.stringify({ operations: [] }))
  const batches: SyncOperation[][] = []
  let batch: SyncOperation[] = []
  let bytes = emptyBody

  for (const operation of operations) {
    const size = utf8Length(JSON.stringify(operation)) + 1 // and the comma
    if (batch.length > 0 && (batch.length === MAX_BATCH_OPERATIONS || bytes + size > MAX_BATCH_BYTES)) {
      batches.push(batch)
      batch = []
      bytes = emptyBody
    }
    batch.push(operation)
    bytes += size
  }
  if (batch.length > 0) batches.push(batch)
  return batches
}
