import type { LibrarySnapshot } from '@/lib/sync-api'
import { isAfter } from '@/lib/sync-meta'

/** The most one `POST /library/batch` takes. */
export const MAX_BATCH_OPERATIONS = 100
export const MAX_BATCH_BYTES = 1_000_000

/** One change, in the shape `POST /library/batch` takes. */
export type SyncOperation =
  | { op: 'put'; type: 'dua' | 'collection'; id: string; data: object }
  | { op: 'put'; type: 'favorites'; data: { duaIds: string[]; updatedAt: string } }
  | { op: 'delete'; type: 'dua' | 'collection'; id: string; deletedAt: string }

/**
 * What changed after `since` (the start of the last sync; null sends everything), and every deletion not yet sent.
 * Deletions go first, so the name of a deleted collection is free again before a new collection takes it.
 */
export function toOperations(snapshot: LibrarySnapshot, since: string | null): SyncOperation[] {
  const { duas, collections, favoriteIds, favoritesUpdatedAt, deletedDuas, deletedCollections } = snapshot
  const deletes = (type: 'dua' | 'collection', tombstones: typeof deletedDuas): SyncOperation[] =>
    tombstones.map((tombstone) => ({ op: 'delete', type, ...tombstone }))
  const puts = (type: 'dua' | 'collection', items: { id: string; updatedAt?: string }[]): SyncOperation[] =>
    items.filter((item) => isAfter(item.updatedAt, since)).map((item) => ({ op: 'put', type, id: item.id, data: item }))

  return [
    ...deletes('collection', deletedCollections),
    ...deletes('dua', deletedDuas),
    ...puts('dua', duas),
    ...puts('collection', collections),
    ...(favoritesUpdatedAt && isAfter(favoritesUpdatedAt, since)
      ? [{ op: 'put' as const, type: 'favorites' as const, data: { duaIds: favoriteIds, updatedAt: favoritesUpdatedAt } }]
      : []),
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
