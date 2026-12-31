import { loadSync, saveSync } from '@/lib/sync-storage'
import { hydrateSync } from '@/redux/reducers/syncSlice'
import type { RootState } from '@/redux/store'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/**
 * Restores the sync choices (automatic, Wi-Fi only), when the last sync was and when the banner was closed, on
 * launch, and saves every later change. Returns true once the saved ones have been loaded.
 */
export function useSyncPersistence(): boolean {
  const dispatch = useDispatch()
  const auto = useSelector((state: RootState) => state.sync.auto)
  const wifiOnly = useSelector((state: RootState) => state.sync.wifiOnly)
  const lastSyncedAt = useSelector((state: RootState) => state.sync.lastSyncedAt)
  const cursor = useSelector((state: RootState) => state.sync.cursor)
  const ownerId = useSelector((state: RootState) => state.sync.ownerId)
  const journalSynced = useSelector((state: RootState) => state.sync.journalSynced)
  const bannerDismissedAt = useSelector((state: RootState) => state.sync.bannerDismissedAt)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    loadSync().then((saved) => {
      if (!active) return
      if (saved) dispatch(hydrateSync(saved))
      setReady(true)
    })
    return () => {
      active = false
    }
  }, [dispatch])

  useEffect(() => {
    if (ready) saveSync({ auto, wifiOnly, lastSyncedAt, cursor, ownerId, journalSynced, bannerDismissedAt })
  }, [auto, wifiOnly, lastSyncedAt, cursor, ownerId, journalSynced, bannerDismissedAt, ready])

  return ready
}
