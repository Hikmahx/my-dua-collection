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
 * Sends what changed since `since` to the server, one batch after another (see lib/sync-push.ts). Throws when a batch
 * did not work. The sync then counts as failed and everything is sent again next time, which is safe: the server
 * keeps the later copy. Downloading the server's changes is not built yet.
 */
export async function syncLibrary(snapshot: LibrarySnapshot, since: string | null): Promise<void> {
  for (const operations of toBatches(toOperations(snapshot, since))) {
    await apiRequest('POST', '/library/batch', { operations })
  }
}
