import type { CollectionIconKey } from '@/components/icons/collection-icons'
import type { UserCollection } from '@/constants/collections'
import { getAllCollections, isCollectionNameTaken, normalizeCollectionName } from '@/lib/collection-utils'
import { normalizeOrder } from '@/lib/list'
import { addTombstones, clearSyncedTombstones, dropTombstone, nowIso, type Tombstone } from '@/lib/sync-meta'
import {
  addDuasToCollections,
  addDuaWithCollections,
  isBuiltInDuaId,
  removeDua,
  type NewCollectionDraft,
} from '@/redux/reducers/duasSlice'
import { mergeDownloaded } from '@/lib/sync-pull'
import { downloadedDuasRemoved, libraryDownloaded, syncedDataCleared, syncSucceeded } from '@/redux/reducers/syncSlice'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface CollectionsState {
  /** Only the collections the user made. The pre-made ones come from data/collection.json. */
  items: UserCollection[]
  /**
   * Ids of the collections (pre-made and the user's) in the order the user arranged them on Home. Collections that are
   * not in it (new ones, or never arranged) go last when it is read: see `orderCollections`.
   */
  order: string[]
  /** The collections the user deleted (or that were left with no dua), kept until the server has been told. */
  deleted: Tombstone[]
}

const initialState: CollectionsState = { items: [], order: [], deleted: [] }

/** A collection cannot exist without a dua: whatever was left with none is deleted (and remembered as deleted at `at`). */
function dropEmptyCollections(state: CollectionsState, at: string) {
  const emptied = state.items.filter((collection) => collection.duaIds.length === 0)
  if (emptied.length === 0) return
  state.items = state.items.filter((collection) => collection.duaIds.length > 0)
  state.deleted = addTombstones(state.deleted, emptied.map((collection) => collection.id), at)
}

/** Keeps only the duas of `collection` that pass `keep`. If that removes any, the collection is stamped `at`. */
function keepDuas(collection: UserCollection, keep: (duaId: string) => boolean, at: string) {
  const kept = collection.duaIds.filter(keep)
  if (kept.length === collection.duaIds.length) return
  collection.duaIds = kept
  collection.updatedAt = at
}

/** Takes duas that are gone out of every collection. A collection left with no dua is deleted. */
function removeFromAll(state: CollectionsState, duaIds: readonly string[]) {
  const at = nowIso()
  for (const collection of state.items) keepDuas(collection, (id) => !duaIds.includes(id), at)
  dropEmptyCollections(state, at)
}

/**
 * Makes `duaId` belong to exactly `collectionIds` among the user's collections (plus the new ones,
 * which are created with this dua as their first). A collection that loses its last dua is
 * deleted: a collection cannot exist without a dua. Ids that match no collection are ignored.
 */
function applyDuaMembership(
  state: CollectionsState,
  duaId: string,
  collectionIds: string[],
  newCollections: NewCollectionDraft[],
  /** true: collections not in `collectionIds` lose the dua. false: they are left as they are. */
  removeFromOthers: boolean,
) {
  const at = nowIso()
  for (const collection of state.items) {
    const wanted = collectionIds.includes(collection.id)
    if (wanted && !collection.duaIds.includes(duaId)) {
      collection.duaIds.push(duaId)
      collection.updatedAt = at
    }
    if (!wanted && removeFromOthers) keepDuas(collection, (id) => id !== duaId, at)
  }
  for (const { id, name, iconKey } of newCollections) {
    if (state.items.some((collection) => collection.id === id)) continue
    state.items.push({
      id,
      name: normalizeCollectionName(name),
      iconKey,
      isUserCreated: true,
      duaIds: [duaId],
      updatedAt: at,
    })
    state.deleted = dropTombstone(state.deleted, id)
  }
  dropEmptyCollections(state, at)
}

const collectionsSlice = createSlice({
  name: 'collections',
  initialState,
  reducers: {
    setCollections(state, action: PayloadAction<UserCollection[]>) {
      state.items = action.payload
    },
    /** Puts back the deleted collections that were saved on the device at launch. */
    setCollectionTombstones(state, action: PayloadAction<Tombstone[]>) {
      state.deleted = action.payload
    },
    /**
     * The user arranged the collections on Home: `ids` is the new order. Ids of collections that do not exist are
     * dropped and the ones left out go last.
     */
    setCollectionOrder(state, action: PayloadAction<string[]>) {
      state.order = normalizeOrder(
        getAllCollections(state.items).map((collection) => collection.id),
        action.payload,
      )
    },
    /**
     * Changes the name and icon of one of the user's collections (Edit collection > Edit name and icon). A blank name,
     * or one that another collection (pre-made or the user's) already has, is ignored. Its own name in other
     * capitals is fine. Nothing is stamped when neither the name nor the icon changed.
     */
    updateCollection(state, action: PayloadAction<{ id: string; name: string; iconKey: CollectionIconKey }>) {
      const collection = state.items.find((c) => c.id === action.payload.id)
      const name = normalizeCollectionName(action.payload.name)
      if (!collection || !name) return
      if (isCollectionNameTaken(name, state.items.filter((c) => c.id !== collection.id))) return
      const { iconKey } = action.payload
      if (collection.name === name && collection.iconKey === iconKey) return
      collection.name = name
      collection.iconKey = iconKey
      collection.updatedAt = nowIso()
    },
    /**
     * A new order for the duas of one of the user's collections (Edit collection > Reorder duas). `duaIds` is
     * the duas on screen in their new order; ids this device cannot show are kept, at the end. An empty list is
     * ignored (use `removeCollection` to delete).
     */
    reorderCollection(state, action: PayloadAction<{ id: string; duaIds: string[] }>) {
      const collection = state.items.find((c) => c.id === action.payload.id)
      if (!collection || action.payload.duaIds.length === 0) return
      const ordered = action.payload.duaIds
      collection.duaIds = [...ordered, ...collection.duaIds.filter((duaId) => !ordered.includes(duaId))]
      collection.updatedAt = nowIso()
    },
    /**
     * Takes these duas out of one collection (Edit collection > Select duas). They stay in the dua library and in
     * their other collections. A collection left with no duas is deleted: it cannot exist without one.
     */
    removeDuasFromCollection(state, action: PayloadAction<{ id: string; duaIds: string[] }>) {
      const collection = state.items.find((c) => c.id === action.payload.id)
      if (!collection) return
      const removed = new Set(action.payload.duaIds)
      const at = nowIso()
      keepDuas(collection, (duaId) => !removed.has(duaId), at)
      dropEmptyCollections(state, at)
    },
    /**
     * The "Save to collection" sheet: puts the dua in exactly these collections of the user's
     * (taking it out of the others) and creates the new ones with this dua as their first. Use the
     * `saveDuaCollections` thunk, which makes sure a dua the user added is left in at least one.
     */
    setDuaCollections(
      state,
      action: PayloadAction<{
        duaId: string
        /** Ids of the collections that exist already and should hold the dua. */
        collectionIds: string[]
        newCollections?: NewCollectionDraft[]
      }>,
    ) {
      const { duaId, collectionIds, newCollections = [] } = action.payload
      applyDuaMembership(state, duaId, collectionIds, newCollections, true)
    },
    /**
     * A shared collection the user accepted: their own copy, with its own id. Use the `receiveSharedCollection`
     * thunk, which adds the duas that had to be copied first. A collection with no duas is ignored.
     */
    collectionReceived(state, action: PayloadAction<UserCollection>) {
      if (action.payload.duaIds.length === 0) return
      if (state.items.some((collection) => collection.id === action.payload.id)) return
      state.items.push({ ...action.payload, updatedAt: nowIso() })
      state.deleted = dropTombstone(state.deleted, action.payload.id)
    },
    /** Deletes the collection and its order. The duas themselves stay in the library. */
    removeCollection(state, action: PayloadAction<string>) {
      if (!state.items.some((c) => c.id === action.payload)) return
      state.items = state.items.filter((c) => c.id !== action.payload)
      state.deleted = addTombstones(state.deleted, [action.payload], nowIso())
    },
  },
  extraReducers: (builder) => {
    // A new dua and the collections it goes into are saved in one step, so a collection is only ever
    // created together with its first dua (a cancelled or failed add creates nothing)
    builder.addCase(addDuaWithCollections, (state, action) => {
      const { dua, collectionIds, newCollections } = action.payload
      applyDuaMembership(state, dua.id, collectionIds, newCollections, false)
    })
    // Existing duas go into collections: new collections are created with the first dua, and the
    // rest of the duas are added to them like to any other collection
    builder.addCase(addDuasToCollections, (state, action) => {
      const { duaIds, collectionIds, newCollections } = action.payload
      const wanted = [...collectionIds, ...newCollections.map((collection) => collection.id)]
      duaIds.forEach((duaId, index) =>
        applyDuaMembership(state, duaId, wanted, index === 0 ? newCollections : [], false),
      )
    })
    builder.addCase(libraryDownloaded, (state, action) => {
      const { library, startedAt, replace } = action.payload
      const merged = mergeDownloaded(
        { items: state.items, deleted: state.deleted },
        { changed: library.collections, deleted: library.deleted.collections, replace },
        startedAt,
      )
      state.items = merged.items
      state.deleted = merged.deleted
    })
    // the order on Home is kept: it is not synced, and ids that match nothing are ignored
    builder.addCase(syncedDataCleared, (state) => {
      state.items = []
      state.deleted = []
    })
    builder.addCase(downloadedDuasRemoved, (state, action) => {
      removeFromAll(state, action.payload)
    })
    // The server has been told about the deletions made before the sync began: they need no more remembering
    builder.addCase(syncSucceeded, (state, action) => {
      state.deleted = clearSyncedTombstones(state.deleted, action.payload.at)
    })
    // A dua deleted from the library leaves every collection. A collection that only had this dua
    // goes with it, because a collection cannot exist without a dua
    builder.addCase(removeDua, (state, action) => {
      if (isBuiltInDuaId(action.payload)) return // pre-made duas are never deleted (see duasSlice)
      removeFromAll(state, [action.payload])
    })
  },
})

export const {
  setCollections,
  setCollectionTombstones,
  setCollectionOrder,
  updateCollection,
  reorderCollection,
  removeDuasFromCollection,
  setDuaCollections,
  collectionReceived,
  removeCollection,
} = collectionsSlice.actions
export default collectionsSlice.reducer
