import { toggleInList } from '@/lib/list'
import { useCallback, useEffect, useState } from 'react'

/** What a Dua journal screen is doing: the normal view, selecting rows to delete (a tick circle on every row) or reordering (a grip). */
export type JournalMode = 'view' | 'select' | 'reorder'

/**
 * The mode of a Dua journal screen, and the rows ticked while selecting. `rowIds` are the ids of the rows on screen.
 * When the rows run out (nothing left to select, fewer than two to arrange) it goes back to the normal view by
 * itself. Changing the mode always starts from an empty selection, and a ticked row that disappears is forgotten.
 */
export function useJournalMode(rowIds: string[]) {
  const [mode, setModeState] = useState<JournalMode>('view')
  const [ticked, setTicked] = useState<string[]>([])
  const rowCount = rowIds.length

  const setMode = useCallback((next: JournalMode) => {
    setTicked([])
    setModeState(next)
  }, [])

  useEffect(() => {
    if ((mode === 'select' && rowCount === 0) || (mode === 'reorder' && rowCount < 2)) setMode('view')
  }, [mode, rowCount, setMode])

  return {
    mode,
    setMode,
    done: () => setMode('view'),
    selectedIds: ticked.filter((id) => rowIds.includes(id)),
    toggle: (id: string) => setTicked((current) => toggleInList(current, id)),
  }
}
