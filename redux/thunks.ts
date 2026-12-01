import type { UserCollection } from '@/constants/collections'
import {
  getOnlyHereDuaIds,
  isCollectionNameTaken,
  isInPremadeCollection,
  validateCollectionName,
  type CollectionNameError,
} from '@/lib/collection-utils'
import {
  collectionReceived,
  pruneMissingDuas,
  removeCollection,
  removeDuasFromCollection,
  setDuaCollections,
} from '@/redux/reducers/collectionsSlice'
import {
  addDua,
  addDuasToCollections,
  addDuaWithCollections,
  isBuiltInDuaId,
  removeDua,
  type Dua,
  type NewCollectionDraft,
} from '@/redux/reducers/duasSlice'
import type { AppDispatch, RootState } from '@/redux/store'

type AppThunk<Result> = (dispatch: AppDispatch, getState: () => RootState) => Result

/** The chosen ids that are collections the user really has. Anything else (a pre-made id) is dropped. */
const ownCollectionIds = (state: RootState, ids: string[]) =>
  ids.filter((id) => state.collections.items.some((collection) => collection.id === id))

/**
 * Why a new collection's name cannot be used, or null when every one can: not empty, not the name of another
 * collection (pre-made or the user's), and not the same as another new one in this save (see
 * `validateCollectionName`). The forms check this as the user types; this keeps the rule true whichever screen
 * sends the save.
 */
const findNewCollectionNameError = (state: RootState, drafts: NewCollectionDraft[]): CollectionNameError | null => {
  for (const [index, draft] of drafts.entries()) {
    const { error } = validateCollectionName(
      draft.name,
      state.collections.items,
      drafts.slice(0, index).map((other) => other.name),
    )
    if (error) return error
  }
  return null
}

const newCollectionNamesAreValid = (state: RootState, drafts: NewCollectionDraft[]) =>
  findNewCollectionNameError(state, drafts) === null

/**
 * Adds a new dua the user made. It must go into at least one of the user's collections (existing
 * or new); otherwise nothing is saved and this returns false, and the same when a new collection's name cannot
 * be used. The dua and its new collections are saved in one step, so nothing is left half-made.
 */
export const createDuaInCollections =
  (dua: Dua, collectionIds: string[], newCollections: NewCollectionDraft[]): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState()
    const existing = ownCollectionIds(state, collectionIds)
    if (existing.length + newCollections.length === 0) return false
    if (!newCollectionNamesAreValid(state, newCollections)) return false
    dispatch(addDuaWithCollections({ dua, collectionIds: existing, newCollections }))
    return true
  }

/**
 * Sets which of the user's collections a dua is in (the "Save to collection" sheet). A dua the
 * user added has to stay in at least one; a built-in dua can leave them all because it is in a
 * pre-made collection. Returns false (and changes nothing) when that rule would be broken, or when a new
 * collection's name cannot be used.
 */
export const saveDuaCollections =
  (dua: Dua, collectionIds: string[], newCollections: NewCollectionDraft[]): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState()
    const existing = ownCollectionIds(state, collectionIds)
    if (existing.length + newCollections.length === 0 && !isInPremadeCollection(dua)) return false
    if (!newCollectionNamesAreValid(state, newCollections)) return false
    dispatch(setDuaCollections({ duaId: dua.id, collectionIds: existing, newCollections }))
    return true
  }

/**
 * The result of `saveExistingDuasToCollections`: how many duas joined a collection, or why nothing was saved
 * ('invalid': no dua or no collection was left; 'nothingNew': every dua was in the chosen collections already;
 * 'empty' / 'taken': a new collection's name cannot be used).
 */
export type SaveExistingDuasResult =
  | { ok: true; added: number }
  | { ok: false; reason: 'invalid' | 'nothingNew' | CollectionNameError }

/**
 * Adds duas that already exist (pre-made or the user's own) to the user's collections, existing or
 * new (a new collection is created with these duas). Ids that are not a real dua are dropped.
 * When it succeeds, `added` counts the duas that joined a collection they were not in yet. When nothing is saved,
 * `reason` says why, so the screen can show the right message.
 */
export const saveExistingDuasToCollections =
  (duaIds: string[], collectionIds: string[], newCollections: NewCollectionDraft[]): AppThunk<SaveExistingDuasResult> =>
  (dispatch, getState) => {
    const state = getState()
    const duas = duaIds.filter((id) => state.duas.items.some((dua) => dua.id === id))
    const existing = ownCollectionIds(state, collectionIds)
    if (duas.length === 0 || existing.length + newCollections.length === 0) return { ok: false, reason: 'invalid' }
    const nameError = findNewCollectionNameError(state, newCollections)
    if (nameError) return { ok: false, reason: nameError }
    // A new collection takes every dua; an existing one only counts for a dua it does not list yet
    const joinsSomething = (duaId: string) =>
      newCollections.length > 0 ||
      existing.some((id) => !state.collections.items.find((collection) => collection.id === id)?.duaIds.includes(duaId))
    const added = duas.filter(joinsSomething).length
    if (added === 0) return { ok: false, reason: 'nothingNew' }
    dispatch(addDuasToCollections({ duaIds: duas, collectionIds: existing, newCollections }))
    return { ok: true, added }
  }

/**
 * Puts a shared collection the user accepted into their library: first the duas that had to be copied (the
 * ones that are not built in), then the collection that lists them. Returns false (and changes nothing) when
 * the collection has no duas (a collection cannot exist without one), or when the user already has a collection
 * with its name (see `isCollectionNameTaken`).
 */
export const receiveSharedCollection =
  (collection: UserCollection, copies: Dua[]): AppThunk<boolean> =>
  (dispatch, getState) => {
    if (collection.duaIds.length === 0) return false
    if (isCollectionNameTaken(collection.name, getState().collections.items)) return false
    for (const copy of copies) dispatch(addDua(copy))
    dispatch(collectionReceived(collection))
    return true
  }

/**
 * Deletes duas the user added, for good: from the library, from Favorites and from every collection (a collection
 * left with no dua goes too). Pre-made duas and ids that are not a dua are skipped. Returns how many were deleted.
 * Duas already shared with other people are not touched: what they accepted is their own copy.
 */
export const deleteUserDuas =
  (duaIds: string[]): AppThunk<number> =>
  (dispatch, getState) => {
    const existing = new Set(getState().duas.items.map((dua) => dua.id))
    const ids = duaIds.filter((id) => existing.has(id) && !isBuiltInDuaId(id))
    ids.forEach((id) => dispatch(removeDua(id)))
    return ids.length
  }

/**
 * Deletes one of the user's collections (the duas stay in the app). A dua the user added has to stay in at least one
 * collection, so if one of them is in no other, nothing is changed and this returns false (it can be added to another
 * collection or deleted for good first, see `deleteUserDuas`). Returns false too when there is no such collection.
 */
export const deleteUserCollection =
  (collectionId: string): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState()
    const collection = state.collections.items.find((item) => item.id === collectionId)
    if (!collection) return false
    if (getOnlyHereDuaIds(collection.duaIds, collectionId, state.duas.items, state.collections.items).length > 0) return false
    dispatch(removeCollection(collectionId))
    return true
  }

/**
 * Takes duas out of one of the user's collections (they stay in the library). A dua the user added has to stay in at
 * least one collection, so if one of these is in no other, nothing is changed and this returns false (it can be
 * deleted for good instead, see `deleteUserDuas`). A collection left with no dua is deleted.
 */
export const takeDuasOutOfCollection =
  (collectionId: string, duaIds: string[]): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState()
    if (getOnlyHereDuaIds(duaIds, collectionId, state.duas.items, state.collections.items).length > 0) return false
    dispatch(removeDuasFromCollection({ id: collectionId, duaIds }))
    return true
  }

/** Run once the duas and the collections are loaded: collections forget dua ids that no dua has any more. */
export const cleanUpCollections = (): AppThunk<void> => (dispatch, getState) => {
  dispatch(pruneMissingDuas(getState().duas.items.map((dua) => dua.id)))
}
