import { loadJournalLists, loadJournalSyncMeta, saveJournalLists, saveJournalSyncMeta } from '@/lib/journal-storage'
import { setJournalLists, setJournalSyncMeta } from '@/redux/reducers/journalSlice'
import type { RootState } from '@/redux/store'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/**
 * Restores the Dua journal's lists on launch (the five pre-made ones stay on a first launch) and saves every later
 * change right away. Returns true once the saved lists have been loaded.
 */
export function useJournalPersistence(): boolean {
  const dispatch = useDispatch()
  const lists = useSelector((state: RootState) => state.journal.lists)
  const deletedLists = useSelector((state: RootState) => state.journal.deletedLists)
  const deletedDuas = useSelector((state: RootState) => state.journal.deletedDuas)
  const orderUpdatedAt = useSelector((state: RootState) => state.journal.orderUpdatedAt)
  const unsyncedListIds = useSelector((state: RootState) => state.journal.unsyncedListIds)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([loadJournalLists(), loadJournalSyncMeta()]).then(([saved, meta]) => {
      if (!active) return
      if (saved) dispatch(setJournalLists(saved))
      dispatch(setJournalSyncMeta(meta))
      setReady(true)
    })
    return () => {
      active = false
    }
  }, [dispatch])

  useEffect(() => {
    if (!ready) return
    saveJournalLists(lists)
  }, [lists, ready])

  useEffect(() => {
    if (ready) saveJournalSyncMeta({ deletedLists, deletedDuas, orderUpdatedAt, unsyncedListIds })
  }, [deletedLists, deletedDuas, orderUpdatedAt, unsyncedListIds, ready])

  return ready
}
