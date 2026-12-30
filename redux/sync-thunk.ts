import { accountFavoritesMerged, BUILT_IN_DUAS } from '@/redux/reducers/duasSlice'
import { downloadedDuasRemoved, libraryDownloaded, syncBlocked, syncFailed, syncStarted, syncSucceeded } from '@/redux/reducers/syncSlice'
import { saveCollections, saveCollectionTombstones } from '@/lib/collections-storage'
import { toStoredDuas } from '@/lib/dua-utils'
import { saveCachedDuas } from '@/lib/duas-storage'
import { getConnection } from '@/lib/network'
import { pullLibrary, pushLibrary, type LibrarySnapshot } from '@/lib/sync-api'
import { getRemovedIds } from '@/lib/sync-pull'
import { nowIso } from '@/lib/sync-meta'
import type { AppDispatch, RootState } from '@/redux/store'

type AppThunk<Result> = (dispatch: AppDispatch, getState: () => RootState) => Result

/** What `runSync` did. Only 'synced' and 'failed' changed anything; the rest are reasons it did not start. */
export type SyncResult = 'synced' | 'failed' | 'signed-out' | 'busy' | 'off' | 'offline' | 'wifi'

/** Why a sync cannot start at all right now (nobody is signed in, or one is already running), or null. */
const cannotStart = (state: RootState): SyncResult | null =>
  !state.user.currentUser ? 'signed-out' : state.sync.status === 'syncing' ? 'busy' : null

/** Everything on the device that the server should have (see `LibrarySnapshot`). */
export function buildLibrarySnapshot(state: RootState): LibrarySnapshot {
  const { duas, collections } = state
  const stored = toStoredDuas(duas.items, BUILT_IN_DUAS, duas.favoriteOrder, {
    favoritesUpdatedAt: duas.favoritesUpdatedAt,
    deleted: duas.deleted,
  })
  return {
    duas: stored.userDuas,
    collections: collections.items,
    favoriteIds: stored.favoriteIds,
    favoritesUpdatedAt: stored.favoritesUpdatedAt,
    deletedDuas: stored.deleted ?? [],
    deletedCollections: collections.deleted,
  }
}

/** Writes the duas and collections to the device now. Throws when it did not work, so the cursor is not moved past them. */
async function saveLibrary({ duas, collections }: RootState) {
  const { favoritesUpdatedAt, deleted } = duas
  const saved = await Promise.all([
    saveCachedDuas(duas.items, duas.favoriteOrder, { favoritesUpdatedAt, deleted }),
    saveCollections(collections.items),
    saveCollectionTombstones(collections.deleted),
  ])
  if (saved.includes(false)) throw new Error('Could not save the downloaded library')
}

/**
 * Syncs the library with the server, for the signed-in user.
 *
 * `manual` is true when the user asked for it ("Sync now"): that works even with automatic sync off, and on mobile
 * data when "Wi-Fi only" is on. An automatic one (`manual: false`) respects both settings. With no internet nothing is
 * tried; the state remembers why (see `blockedBy`) so Settings can say "Waiting for Wi-Fi".
 *
 * The time the sync began is taken BEFORE the snapshot is built: a change made while the request is on its way is
 * stamped later, so it is still waiting afterwards instead of being counted as sent.
 */
export const runSync =
  ({ manual }: { manual: boolean }): AppThunk<Promise<SyncResult>> =>
  async (dispatch, getState) => {
    const before = getState()
    const blocked = cannotStart(before)
    if (blocked) return blocked
    if (!manual && !before.sync.auto) return 'off'

    const connection = await getConnection()
    if (!connection.online) {
      dispatch(syncBlocked('offline'))
      return 'offline'
    }
    if (!manual && before.sync.wifiOnly && !connection.wifi) {
      dispatch(syncBlocked('wifi'))
      return 'wifi'
    }

    // the checks above waited for the network: someone else may have started a sync, or the user signed out, meanwhile
    const blockedNow = cannotStart(getState())
    if (blockedNow) return blockedNow

    const userId = getState().user.currentUser?.id
    const checkSameAccount = () => {
      if (getState().user.currentUser?.id !== userId) throw new Error('The account changed during the sync')
    }
    dispatch(syncStarted(userId!))
    try {
      const { cursor, lastSyncedAt } = getState().sync
      if (!cursor) {
        // the first sync: merge the account's favorites into what is here before anything is sent
        const account = await pullLibrary(null)
        checkSameAccount()
        dispatch(accountFavoritesMerged(account.favorites?.duaIds ?? []))
      }
      const startedAt = nowIso()
      // with no cursor yet everything is sent, so the full download that follows can safely replace what is here
      const superseded = await pushLibrary(buildLibrarySnapshot(getState()), cursor ? lastSyncedAt : null)
      // the server's newer copy may be older than the cursor, so then everything is downloaded again ('0')
      const library = await pullLibrary(cursor && superseded ? '0' : cursor)
      checkSameAccount()
      // a full reply to a cursor means the server no longer knows it (a reset database): merge, never remove
      const duasBefore = getState().duas.items
      dispatch(libraryDownloaded({ library, startedAt, replace: library.full && !cursor }))
      dispatch(downloadedDuasRemoved(getRemovedIds(duasBefore, library.deleted.duas, getState().duas.items)))
      await saveLibrary(getState())
      dispatch(syncSucceeded({ at: startedAt, cursor: library.cursor }))
      return 'synced'
    } catch {
      dispatch(syncFailed())
      return 'failed'
    }
  }
