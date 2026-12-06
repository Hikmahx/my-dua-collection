import { getUnsyncedInfo } from '@/lib/sync-status'
import { isBuiltInDuaId } from '@/redux/reducers/duasSlice'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/**
 * Where syncing stands: is anybody signed in, the choices, what is happening now, and how much is waiting to be
 * synced (`unsynced`, worked out from the `updatedAt` stamps and deletions, see lib/sync-status.ts).
 */
export function useSyncStatus() {
  const signedIn = useSelector((state: RootState) => !!state.user.currentUser)
  const sync = useSelector((state: RootState) => state.sync)
  const duas = useSelector((state: RootState) => state.duas.items)
  const favoritesUpdatedAt = useSelector((state: RootState) => state.duas.favoritesUpdatedAt)
  const deletedDuas = useSelector((state: RootState) => state.duas.deleted)
  const collections = useSelector((state: RootState) => state.collections.items)
  const deletedCollections = useSelector((state: RootState) => state.collections.deleted)

  const ownDuas = useMemo(() => duas.filter((dua) => !isBuiltInDuaId(dua.id)), [duas])

  const unsynced = useMemo(
    () =>
      getUnsyncedInfo({
        duas: ownDuas,
        collections,
        favoritesUpdatedAt,
        deletedDuas,
        deletedCollections,
        lastSyncedAt: sync.lastSyncedAt,
      }),
    [ownDuas, collections, favoritesUpdatedAt, deletedDuas, deletedCollections, sync.lastSyncedAt],
  )

  return { signedIn, ...sync, unsynced, ownItemCount: ownDuas.length + collections.length }
}
