import type { UserCollection } from '@/constants/collections'
import type { Tombstone } from '@/lib/sync-meta'
import type { DuaContent } from '@/redux/reducers/duasSlice'

/**
 * Everything on this device that the server should have, in the shape the sync API will take (see "Sync" in DATA.md).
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

/** How long the pretend request takes, so the "Syncing…" state can be seen and tried. */
const FAKE_DELAY_MS = 900
/** Set to true to try how the app looks when a sync fails. */
const FAKE_FAILURE = false

/**
 * Sends the library to the server and brings back what changed there. Throws when it did not work.
 *
 * PLACEHOLDER until the backend exists: it waits a moment and succeeds, so every screen, the automatic sync and the
 * banner can be tried. This file and `lib/network.ts` are the only ones that change when the backend is ready:
 * the real version calls `POST /library/batch` and `GET /library` (see the API contract), keeps the later of two
 * copies with `winner` from `lib/sync-meta.ts`, and returns what the server had that this device did not. Applying
 * that to the Redux state is the one new thing the sync thunk (`redux/sync-thunk.ts`) will need.
 */
export async function syncLibrary(snapshot: LibrarySnapshot): Promise<void> {
  void snapshot
  await new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS))
  if (FAKE_FAILURE) throw new Error('Sync failed (pretend)')
}
