import { loadJournalLists, saveJournalLists } from '@/lib/journal-storage'
import { setJournalLists } from '@/redux/reducers/journalSlice'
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
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    loadJournalLists().then((saved) => {
      if (!active) return
      if (saved) dispatch(setJournalLists(saved))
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

  return ready
}
