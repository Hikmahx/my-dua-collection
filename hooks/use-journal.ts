import { MAX_JOURNAL_LISTS, type NamedJournalList } from '@/constants/journal'
import { useT } from '@/hooks/use-t'
import { createId } from '@/lib/id'
import { nameJournalList } from '@/lib/journal-utils'
import {
  addJournalDuas,
  addJournalList,
  editJournalDua,
  removeJournalDuas,
  removeJournalLists,
  renameJournalList,
  reorderJournalDuas,
  reorderJournalLists,
} from '@/redux/reducers/journalSlice'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/** The Dua journal: its lists (pre-made names in the app language) and everything the screens do to them. */
export function useJournal() {
  const dispatch = useDispatch()
  const t = useT()
  const raw = useSelector((state: RootState) => state.journal.lists)
  const lists: NamedJournalList[] = useMemo(() => raw.map((list) => nameJournalList(list, t)), [raw, t])

  const actions = useMemo(
    () => ({
      addList: (name: string) => dispatch(addJournalList({ id: createId('journal'), name })),
      renameList: (id: string, name: string) => dispatch(renameJournalList({ id, name })),
      removeLists: (ids: string[]) => dispatch(removeJournalLists(ids)),
      reorderLists: (ids: string[]) => dispatch(reorderJournalLists(ids)),
      addDuas: (listId: string, texts: string[]) => dispatch(addJournalDuas({ listId, duas: texts.map((text) => ({ id: createId('jdua'), text })) })),
      editDua: (listId: string, duaId: string, text: string) => dispatch(editJournalDua({ listId, duaId, text })),
      removeDuas: (listId: string, duaIds: string[]) => dispatch(removeJournalDuas({ listId, duaIds })),
      reorderDuas: (listId: string, duaIds: string[]) => dispatch(reorderJournalDuas({ listId, duaIds })),
    }),
    [dispatch],
  )

  return { lists, canAddList: lists.length < MAX_JOURNAL_LISTS, ...actions }
}
