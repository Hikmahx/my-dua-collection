import { BUILT_IN_DUAS } from '@/redux/reducers/duasSlice'
import { syncBlocked, syncFailed, syncStarted, syncSucceeded } from '@/redux/reducers/syncSlice'
import { toStoredDuas } from '@/lib/dua-utils'
import { getConnection } from '@/lib/network'
import { syncLibrary, type LibrarySnapshot } from '@/lib/sync-api'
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

    const startedAt = nowIso()
    dispatch(syncStarted())
    try {
      await syncLibrary(buildLibrarySnapshot(getState()), getState().sync.lastSyncedAt)
      dispatch(syncSucceeded({ at: startedAt }))
      return 'synced'
    } catch {
      dispatch(syncFailed())
      return 'failed'
    }
  }
