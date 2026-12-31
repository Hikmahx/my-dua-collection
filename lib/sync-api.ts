import type { UserCollection } from '@/constants/collections'
import { apiRequest } from '@/lib/api'
import type { JournalData, JournalDuaRecord, JournalListRecord } from '@/lib/journal-sync'
import type { Tombstone } from '@/lib/sync-meta'
import { toBatches, toOperations } from '@/lib/sync-push'
import type { DuaContent } from '@/redux/reducers/duasSlice'

/**
 * Everything on this device that the server should have, in the shape the sync API takes (see "Sync" in DATA.md).
 * Built-in duas and pre-made collections are not here: the server never stores them.
 */
export interface LibrarySnapshot {
  /** The duas the user added or received, without `isFavorite`. Each has its own `updatedAt`. */
  duas: DuaContent[]
  /** The collections the user made or received. Each has its own `updatedAt`. */
  collections: UserCollection[]
  /** Ids of the favorite duas (built-in or added), in the user's order. */
  favoriteIds: string[]
  /** When the favorites list last changed. */
  favoritesUpdatedAt?: string
  /** Duas and collections deleted on this device that the server has not been told about yet. */
  deletedDuas: Tombstone[]
  deletedCollections: Tombstone[]
  journal: JournalData
}

/**
 * Sends what changed since `since` (null sends everything), one batch after another (see lib/sync-push.ts). Throws
 * when a batch did not work: everything is sent again next time, which is safe because the server keeps the later copy.
 *
 * `superseded` is true when the server ignored a change because it had a newer copy (a phone with a slow clock, say).
 * `refusedListIds` are the journal lists the account has no room for.
 */
export async function pushLibrary(
  snapshot: LibrarySnapshot,
  since: string | null,
  wholeJournal = false,
): Promise<{ superseded: boolean; refusedListIds: string[] }> {
  let superseded = false
  const refused = new Set<string>()
  for (const operations of toBatches(toOperations(snapshot, since, wholeJournal))) {
    const { results } = await apiRequest<{ results: { status: string }[] }>('POST', '/library/batch', { operations })
    // results come back in the order of the operations, and lists are sent before their duas
    results.forEach(({ status }, index) => {
      const operation = operations[index]
      if (operation.op === 'put' && operation.type === 'journalList' && status === 'rejected') refused.add(operation.id)
      const ofRefusedList =
        operation.op === 'put' && operation.type === 'journalDua' && refused.has((operation.data as JournalDuaRecord).listId)
      if (status === 'superseded' && !ofRefusedList) superseded = true
    })
  }
  return { superseded, refusedListIds: [...refused] }
}

/** What `GET /library` answers. */
export interface LibraryDownload {
  /** Send as `since` next time, once everything here is saved on the device. */
  cursor: string
  /** This is the whole library, not only what changed. */
  full: boolean
  duas: DuaContent[]
  collections: UserCollection[]
  /** Missing when it has not changed. */
  favorites?: { duaIds: string[]; updatedAt: string }
  journalLists: JournalListRecord[]
  journalDuas: JournalDuaRecord[]
  /** Missing when it has not changed. */
  journalOrder?: { listIds: string[]; updatedAt: string }
  deleted: { duas: Tombstone[]; collections: Tombstone[]; journalLists: Tombstone[]; journalDuas: Tombstone[] }
}

/** What changed on the server after `cursor`, or everything when there is none. */
export const pullLibrary = (cursor: string | null) =>
  apiRequest<LibraryDownload>('GET', cursor ? `/library?since=${cursor}` : '/library')
