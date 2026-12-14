import type { NewCollectionDraft } from '@/redux/reducers/duasSlice'
import { useCollections } from '@/hooks/use-collections'
import { useNewCollectionDialog } from '@/hooks/use-new-collection-dialog'
import { toggleInList } from '@/lib/list'
import { useCallback, useMemo, useState } from 'react'

/** The collections an add-dua form will save into. */
export interface ChosenCollections {
  /** Ids of the user's collections that exist already. */
  existingIds: string[]
  /** Collections made with "+" and still chosen. They are only created when the dua(s) are saved. */
  newCollections: NewCollectionDraft[]
  /** Nothing is chosen: the form has to ask for a collection. */
  isEmpty: boolean
}

/**
 * Which of the user's collections are chosen, shared by the add-dua form ("New" and "Existing") and the
 * "Save to collection" sheet: the ticked ones, the new ones made with the "+" pill (they only exist
 * here until the save), and the "new collection" dialog itself. `initialIds` are the collections to start with (the
 * one the form was opened from, or the ones a dua is in); `reset` starts over from other ones.
 * `resolve` gives what to save, see below.
 */
export function useCollectionChoice(initialIds: string[] = []) {
  // Only the collections the user made can be chosen: the pre-made ones are read only
  const { userCollections } = useCollections()
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    initialIds.filter((id) => userCollections.some((collection) => collection.id === id)),
  )
  const [drafts, setDrafts] = useState<NewCollectionDraft[]>([])
  // A made collection stops being pending once the save created it: it is then one of userCollections, so listing it
  // from both would show it twice (and repeat its key)
  const pendingCollections = useMemo(
    () => drafts.filter((draft) => !userCollections.some((collection) => collection.id === draft.id)),
    [drafts, userCollections],
  )

  const toggle = useCallback((id: string) => setSelectedIds((current) => toggleInList(current, id)), [])

  // The collection made in the dialog after "+": it is chosen right away, but only made when the form is saved
  const newCollection = useNewCollectionDialog(
    (created) => {
      setDrafts((current) => [...current, created])
      setSelectedIds((current) => [...current, created.id])
    },
    pendingCollections.map((collection) => collection.name),
  )
  const { close: closeNewCollection } = newCollection

  /** Starts over: these collections ticked, no new ones, and the "new collection" dialog closed. */
  const reset = useCallback(
    (ids: string[]) => {
      setSelectedIds(ids)
      setDrafts([])
      closeNewCollection()
    },
    [closeNewCollection],
  )

  /** What to save into. The collections made with "+" and unchosen again are dropped. */
  const resolve = useCallback((): ChosenCollections => {
    const newCollections = pendingCollections.filter((draft) => selectedIds.includes(draft.id))
    const existingIds = selectedIds.filter((id) => !newCollections.some((draft) => draft.id === id))
    return { existingIds, newCollections, isEmpty: selectedIds.length === 0 }
  }, [selectedIds, pendingCollections])

  return { userCollections, selectedIds, pendingCollections, toggle, newCollection, reset, resolve }
}

export type CollectionChoice = ReturnType<typeof useCollectionChoice>
