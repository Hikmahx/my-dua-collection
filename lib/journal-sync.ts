import type { JournalDua, JournalList } from '@/constants/journal'
import type { JournalSyncMeta } from '@/lib/journal-storage'
import { reorderById } from '@/lib/list'
import { keepsLocal, mergeDownloaded } from '@/lib/sync-pull'
import type { Tombstone } from '@/lib/sync-meta'

export type JournalData = JournalSyncMeta & { lists: JournalList[] }

/** The server keeps a list and each of its duas apart; on the device the duas are inside the list. */
export type JournalListRecord = Omit<JournalList, 'duas'> & { duaIds: string[] }
export type JournalDuaRecord = JournalDua & { listId: string }

export const toListRecords = (lists: readonly JournalList[]): JournalListRecord[] =>
  lists.map(({ duas, ...list }) => ({ ...list, duaIds: duas.map((dua) => dua.id) }))

export const toDuaRecords = (lists: readonly JournalList[]): JournalDuaRecord[] =>
  lists.flatMap((list) => list.duas.map((dua) => ({ ...dua, listId: list.id })))

/** Every date in the journal that could be waiting to sync. */
export const journalStamps = ({ lists, deletedLists, deletedDuas, orderUpdatedAt }: JournalData) => [
  ...[...lists, ...toDuaRecords(lists)].map((item) => item.updatedAt),
  ...[...deletedLists, ...deletedDuas].map((tombstone) => tombstone.deletedAt),
  orderUpdatedAt,
]

export interface JournalDownload {
  lists: JournalListRecord[]
  duas: JournalDuaRecord[]
  order?: { listIds: string[]; updatedAt: string }
  deletedLists: Tombstone[]
  deletedDuas: Tombstone[]
}

/**
 * The device's journal with the server's changes applied (same rules as duas and collections, see sync-pull.ts).
 * Lists still waiting for room are not on the server, so a download leaves them as they are.
 */
export function mergeJournal(local: JournalData, remote: JournalDownload, startedAt: string, replace: boolean): JournalData {
  const waiting = new Set(local.unsyncedListIds)
  const kept = local.lists.filter((list) => waiting.has(list.id))
  const merging = local.lists.filter((list) => !waiting.has(list.id))
  const lists = mergeDownloaded(
    { items: toListRecords(merging), deleted: local.deletedLists },
    { changed: remote.lists, deleted: remote.deletedLists, replace },
    startedAt,
  )
  const duas = mergeDownloaded(
    { items: toDuaRecords(merging), deleted: local.deletedDuas },
    { changed: remote.duas, deleted: remote.deletedDuas, replace },
    startedAt,
  )
  const order = remote.order && !keepsLocal(local.orderUpdatedAt, remote.order.updatedAt, startedAt) ? remote.order : null

  const merged: JournalList[] = lists.items.map(({ duaIds, ...list }) => ({
    ...list,
    // two devices adding to one list keep both: a dua the list's order does not name goes at the end
    duas: reorderById(
      duas.items.filter((dua) => dua.listId === list.id),
      duaIds,
    ).map(({ id, text, updatedAt }) => ({ id, text, updatedAt })),
  }))
  const all = [...merged.filter((list) => !waiting.has(list.id)), ...kept]

  return {
    lists: order ? reorderById(all, order.listIds) : all,
    unsyncedListIds: local.unsyncedListIds,
    deletedLists: lists.deleted,
    deletedDuas: duas.deleted,
    orderUpdatedAt: order ? order.updatedAt : local.orderUpdatedAt,
  }
}
