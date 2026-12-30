import type { UserCollection } from '@/constants/collections'
import { apiRequest } from '@/lib/api'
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
}

/**
 * Sends what changed since `since` (null sends everything), one batch after another (see lib/sync-push.ts). Throws
 * when a batch did not work: everything is sent again next time, which is safe because the server keeps the later copy.
 *
 * Returns true when the server ignored a change because it had a newer copy (a phone with a slow clock, say).
 */
export async function pushLibrary(snapshot: LibrarySnapshot, since: string | null): Promise<boolean> {
  let superseded = false
  for (const operations of toBatches(toOperations(snapshot, since))) {
    const { results } = await apiRequest<{ results: { status: string }[] }>('POST', '/library/batch', { operations })
    superseded ||= results.some((result) => result.status === 'superseded')
  }
  return superseded
}

/** What `GET /library` answers (the journal parts are not used yet). */
export interface LibraryDownload {
  /** Send as `since` next time, once everything here is saved on the device. */
  cursor: string
  /** This is the whole library, not only what changed. */
  full: boolean
  duas: DuaContent[]
  collections: UserCollection[]
  /** Missing when it has not changed. */
  favorites?: { duaIds: string[]; updatedAt: string }
  deleted: { duas: Tombstone[]; collections: Tombstone[] }
}

/** What changed on the server after `cursor`, or everything when there is none. */
export const pullLibrary = (cursor: string | null) =>
  apiRequest<LibraryDownload>('GET', cursor ? `/library?since=${cursor}` : '/library')
