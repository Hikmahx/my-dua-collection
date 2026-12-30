import type { CollectionIconKey } from '@/components/icons/collection-icons'
import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { data } from '@/data'
import { getUnknownIds, normalizeFavoriteOrder } from '@/lib/favorites'
import { addTombstones, clearSyncedTombstones, dropTombstone, nowIso, type Tombstone } from '@/lib/sync-meta'
import { keepsLocal, mergeDownloaded } from '@/lib/sync-pull'
import { downloadedDuasRemoved, libraryDownloaded, syncedDataCleared, syncSucceeded } from '@/redux/reducers/syncSlice'

export type DuaSource = 'quran' | 'hadith'
export type DuaOrigin = 'builtin' | 'manual' | 'ai' | 'image' | 'shared'

export interface Dua {
  id: string
  title: string
  arabicText: string
  transliteration?: string
  translations: Record<string, string> // keyed by language code
  collection: string[] // ids of the pre-made collections the dua is in
  source?: DuaSource
  reference?: string // '21:87' or '11:39-42'
  info?: string // HTML from the rich editor
  /** 1 to 5 lowercase words people search by, e.g. ['forgiveness', 'istighfar']. Missing only on duas saved before tags existed. */
  tags?: string[]
  repeat?: number // how many times the dua is recited; the Dua screen's counter counts down from it
  // audioUrl?: string // reserved for audio recitations (nothing plays it yet)
  origin: DuaOrigin
  /** Id of the user who shared this dua. Missing (or null) when the user made it themselves. Shared copies also have `origin: 'shared'`. */
  sharedBy?: string | null
  isFavorite: boolean
  iconPath?: string // Path to the icon SVG
  /**
   * When the user last changed this dua (ISO 8601, UTC), set by the data layer on every add and edit. Missing on the
   * built-in duas, which are never synced. Sync keeps the copy with the later time (see "Sync" in DATA.md).
   */
  updatedAt?: string
}

/** A dua without the user's own state. This is what dua.json holds and what is saved for added duas. */
export type DuaContent = Omit<Dua, 'isFavorite'>

/** The duas that ship with the app, read from data/dua.json (through `data`). Nothing is a favorite until the user says so. */
export const BUILT_IN_DUAS: Dua[] = data.duas.map((dua) => ({ ...dua, isFavorite: false }))

const BUILT_IN_IDS = new Set(BUILT_IN_DUAS.map((dua) => dua.id))

/**
 * True for a dua that ships with the app (an id in dua.json). Pre-made duas are read only: they
 * can be favorited and put in the user's collections, but never edited or deleted. `updateDua` and
 * `removeDua` (here and in the collections slice) ignore them, whatever screen sends the action.
 */
export const isBuiltInDuaId = (id: string) => BUILT_IN_IDS.has(id)

/** The sync bookkeeping the duas slice keeps next to the duas, and saves with them. */
export interface DuasSyncMeta {
  /** When the favorites list (which duas, and their order) last changed. Missing until the user changes it. */
  favoritesUpdatedAt?: string
  /** The duas the user deleted, kept until the server has been told (see `Tombstone`). */
  deleted: Tombstone[]
}

interface DuasState extends DuasSyncMeta {
  items: Dua[]
  /** Ids of the favorite duas in the order the user arranged them (Favorites lists them this way). */
  favoriteOrder: string[]
}

/** A collection the user is making together with a dua (its name and chosen icon): it only exists once the dua is saved. */
export interface NewCollectionDraft {
  id: string
  name: string
  iconKey: CollectionIconKey
}

/**
 * Saves a new dua together with the collections it goes into (existing ones by id, and new ones to
 * create). Both slices handle this one action, so it is all-or-nothing: no dua without a
 * collection, and no collection without its dua. Use the `createDuaInCollections` thunk, which
 * checks the dua is going into at least one collection before it dispatches this.
 */
export const addDuaWithCollections = createAction<{
  dua: Dua
  collectionIds: string[]
  newCollections: NewCollectionDraft[]
}>('duas/addDuaWithCollections')

/**
 * Puts duas that already exist (pre-made or the user's own) into collections of the user's: the
 * ones they have, and new ones that are created with these duas. Only the collections slice
 * handles it, since the duas themselves do not change. Use the `saveExistingDuasToCollections` thunk.
 */
export const addDuasToCollections = createAction<{
  duaIds: string[]
  collectionIds: string[]
  newCollections: NewCollectionDraft[]
}>('duas/addDuasToCollections')

const initialState: DuasState = {
  items: BUILT_IN_DUAS,
  favoriteOrder: [],
  deleted: [],
}

/**
 * Keeps `favoriteOrder` matching the favorites: a new favorite goes last, an unfavorited dua leaves.
 * When that changes the list compared with `previous` (the order before this action, by default the current one),
 * `favoritesUpdatedAt` is set to now.
 */
const syncFavoriteOrder = (state: DuasState, previous: string[] = state.favoriteOrder) => {
  const next = normalizeFavoriteOrder(state.items, state.favoriteOrder)
  const changed = next.length !== previous.length || next.some((id, index) => id !== previous[index])
  if (changed) state.favoritesUpdatedAt = nowIso()
  state.favoriteOrder = next
}

/** Takes duas that are gone out of the favorites, or they would be kept (and synced) as unknown ids. */
const dropFavorites = (state: DuasState, ids: readonly string[]) => {
  const previous = [...state.favoriteOrder]
  state.favoriteOrder = previous.filter((id) => !ids.includes(id))
  syncFavoriteOrder(state, previous)
}

/** Adds a dua to the list (stamped with the time now, unless it is built in) and keeps `favoriteOrder` matching. */
const pushDua = (state: DuasState, dua: Dua) => {
  state.items.push(isBuiltInDuaId(dua.id) ? dua : { ...dua, updatedAt: nowIso() })
  state.deleted = dropTombstone(state.deleted, dua.id)
  syncFavoriteOrder(state)
}

const duasSlice = createSlice({
  name: 'duas',
  initialState,
  reducers: {
    setDuas(state, action: PayloadAction<Dua[]>) {
      state.items = action.payload
      syncFavoriteOrder(state)
    },
    addDua(state, action: PayloadAction<Dua>) {
      pushDua(state, action.payload)
    },
    /** Deletes a dua the user added. Pre-made duas are read only, so this ignores them. */
    removeDua(state, action: PayloadAction<string>) {
      if (isBuiltInDuaId(action.payload)) return
      if (!state.items.some((dua) => dua.id === action.payload)) return
      state.items = state.items.filter((dua) => dua.id !== action.payload)
      state.deleted = addTombstones(state.deleted, [action.payload], nowIso())
      dropFavorites(state, [action.payload])
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const dua = state.items.find((d) => d.id === action.payload)
      if (dua) dua.isFavorite = !dua.isFavorite
      syncFavoriteOrder(state)
    },
    /** Replaces a dua the user added. Pre-made duas are read only, so this ignores them. */
    updateDua(state, action: PayloadAction<Dua>) {
      if (isBuiltInDuaId(action.payload.id)) return
      const index = state.items.findIndex((d) => d.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, updatedAt: nowIso() }
      }
      syncFavoriteOrder(state)
    },
    /** The user arranged their favorites: `ids` is the new order. Ids this device cannot show are kept, at the end. */
    setFavoriteOrder(state, action: PayloadAction<string[]>) {
      const previous = [...state.favoriteOrder]
      const hidden = getUnknownIds(state.items, previous).filter((id) => !action.payload.includes(id))
      state.favoriteOrder = [...action.payload, ...hidden]
      syncFavoriteOrder(state, previous)
    },
    /**
     * Before the first sync after signing in: the account's favorites and the ones already here become one list, the
     * account's first. Without this the list changed last would replace the other.
     */
    accountFavoritesMerged(state, action: PayloadAction<string[]>) {
      const favorites = new Set([...action.payload, ...state.favoriteOrder])
      for (const dua of state.items) dua.isFavorite = favorites.has(dua.id)
      state.favoriteOrder = [...favorites]
      // stamped only if this added something to the account's list
      syncFavoriteOrder(state, action.payload)
    },
    /** Puts back what was saved on the device at launch: when the favorites last changed, and the deleted duas. */
    setDuasSyncMeta(state, action: PayloadAction<DuasSyncMeta>) {
      state.favoritesUpdatedAt = action.payload.favoritesUpdatedAt
      state.deleted = action.payload.deleted
    },
  },
  extraReducers: (builder) => {
    builder.addCase(addDuaWithCollections, (state, action) => {
      pushDua(state, action.payload.dua)
    })
    builder.addCase(libraryDownloaded, (state, action) => {
      const { library, startedAt, replace } = action.payload
      const merged = mergeDownloaded(
        { items: state.items.filter((dua) => !isBuiltInDuaId(dua.id)), deleted: state.deleted },
        {
          changed: library.duas.map((dua) => ({ ...dua, isFavorite: false })),
          deleted: library.deleted.duas,
          replace,
        },
        startedAt,
      )
      const remote = library.favorites
      if (remote && !keepsLocal(state.favoritesUpdatedAt, remote.updatedAt, startedAt)) {
        state.favoriteOrder = remote.duaIds
        state.favoritesUpdatedAt = remote.updatedAt
      }
      const favorites = new Set(state.favoriteOrder)
      const all = [...state.items.filter((dua) => isBuiltInDuaId(dua.id)), ...merged.items]
      state.items = all.map((dua) => ({ ...dua, isFavorite: favorites.has(dua.id) }))
      state.deleted = merged.deleted
    })
    builder.addCase(syncedDataCleared, () => initialState)
    builder.addCase(downloadedDuasRemoved, (state, action) => {
      dropFavorites(state, action.payload)
    })
    // The server has been told about the deletions made before the sync began: they need no more remembering
    builder.addCase(syncSucceeded, (state, action) => {
      state.deleted = clearSyncedTombstones(state.deleted, action.payload.at)
    })
  },
})

export const {
  setDuas,
  addDua,
  removeDua,
  toggleFavorite,
  updateDua,
  setFavoriteOrder,
  setDuasSyncMeta,
  accountFavoritesMerged,
} = duasSlice.actions
export default duasSlice.reducer
