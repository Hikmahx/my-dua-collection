import { journalStamps } from '@/lib/journal-sync'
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

  const journal = useSelector((state: RootState) => state.journal)

  const ownDuas = useMemo(() => duas.filter((dua) => !isBuiltInDuaId(dua.id)), [duas])

  const unsynced = useMemo(
    () =>
      getUnsyncedInfo({
        duas: ownDuas,
        collections,
        favoritesUpdatedAt,
        deletedDuas,
        deletedCollections,
        otherStamps: journalStamps(journal),
        otherSince: sync.journalSynced ? sync.lastSyncedAt : null,
        lastSyncedAt: sync.lastSyncedAt,
      }),
    [ownDuas, collections, favoritesUpdatedAt, deletedDuas, deletedCollections, journal, sync.journalSynced, sync.lastSyncedAt],
  )

  /** Journal lists the account has no room for. */
  const unsyncedListCount = signedIn ? journal.unsyncedListIds.length : 0

  return { signedIn, ...sync, unsynced, unsyncedListCount, ownItemCount: ownDuas.length + collections.length }
}
