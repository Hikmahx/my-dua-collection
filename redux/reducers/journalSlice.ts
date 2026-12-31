import {
  MAX_JOURNAL_DUA_LENGTH,
  MAX_JOURNAL_LIST_NAME_LENGTH,
  MAX_JOURNAL_LISTS,
  PREMADE_JOURNAL_LISTS,
  STARTER_LIST_DATE,
  type JournalDua,
  type JournalList,
} from '@/constants/journal'
import type { JournalSyncMeta } from '@/lib/journal-storage'
import { mergeJournal, type JournalData } from '@/lib/journal-sync'
import { normalizeJournalText } from '@/lib/journal-utils'
import { reorderById } from '@/lib/list'
import { addTombstones, clearSyncedTombstones, nowIso } from '@/lib/sync-meta'
import { accountDeleted, libraryDownloaded, syncedDataCleared, syncSucceeded } from '@/redux/reducers/syncSlice'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

/** `lists` is in the order the user arranged them; the rest is what sync remembers (see `JournalSyncMeta`). */
type JournalState = JournalData

/** The five pre-made, empty lists. Used on first launch only: after that the saved lists are the truth. */
export const premadeJournalLists = (): JournalList[] =>
  PREMADE_JOURNAL_LISTS.map(({ id, nameKey }) => ({ id, nameKey, duas: [], updatedAt: STARTER_LIST_DATE }))

const initialState: JournalState = { lists: premadeJournalLists(), deletedLists: [], deletedDuas: [], unsyncedListIds: [] }

const cleanName = (name: string) => normalizeJournalText(name).slice(0, MAX_JOURNAL_LIST_NAME_LENGTH).trimEnd()
const cleanDua = (text: string) => normalizeJournalText(text).slice(0, MAX_JOURNAL_DUA_LENGTH).trimEnd()

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    /** Puts back the lists that were saved on the device at launch. */
    setJournalLists(state, action: PayloadAction<JournalList[]>) {
      // all of them: synced lists from two devices can pass the limit, which only stops new ones
      state.lists = action.payload
    },
    /** Puts back the deletions and the reorder time that were saved on the device at launch. */
    setJournalSyncMeta(state, action: PayloadAction<JournalSyncMeta>) {
      Object.assign(state, action.payload)
    },
    /**
     * Before the first sync after signing in, so that merging loses nothing: a starter list deleted here does not
     * delete the account's one, and a list with duas that the account lacks is saved again (even if it was deleted there).
     */
    accountJournalMerged(state, action: PayloadAction<string[]>) {
      const inAccount = new Set(action.payload)
      const starters = new Set(PREMADE_JOURNAL_LISTS.map((list) => list.id))
      state.deletedLists = state.deletedLists.filter(({ id }) => !(starters.has(id) && inAccount.has(id)))
      const at = nowIso()
      for (const list of state.lists) {
        if (list.duas.length === 0 || inAccount.has(list.id)) continue
        list.updatedAt = at
        for (const dua of list.duas) dua.updatedAt = at
      }
    },
    /** The lists the server had no room for. An untouched starter list holds nothing, so it is not kept waiting. */
    journalListsRefused(state, action: PayloadAction<string[]>) {
      const refused = new Set(action.payload)
      state.unsyncedListIds = state.lists
        .filter((list) => refused.has(list.id) && !(list.updatedAt === STARTER_LIST_DATE && list.duas.length === 0))
        .map((list) => list.id)
    },
    /** New list at the end. Ignored when the journal is full (10 lists) or the name is blank. */
    addJournalList(state, action: PayloadAction<{ id: string; name: string }>) {
      const name = cleanName(action.payload.name)
      if (!name || state.lists.length >= MAX_JOURNAL_LISTS) return
      if (state.lists.some((list) => list.id === action.payload.id)) return
      state.lists.push({ id: action.payload.id, name, duas: [], updatedAt: nowIso() })
    },
    /** Renames a list (a pre-made one too: it keeps the new name from then on). A blank name is ignored. */
    renameJournalList(state, action: PayloadAction<{ id: string; name: string }>) {
      const list = state.lists.find((item) => item.id === action.payload.id)
      const name = cleanName(action.payload.name)
      if (!list || !name) return
      list.name = name
      delete list.nameKey
      list.updatedAt = nowIso()
    },
    /** Deletes the lists with these ids (with all their duas). */
    removeJournalLists(state, action: PayloadAction<string[]>) {
      const removed = new Set(action.payload)
      const ids = state.lists.filter((list) => removed.has(list.id)).map((list) => list.id)
      state.deletedLists = addTombstones(state.deletedLists, ids, nowIso())
      state.lists = state.lists.filter((list) => !removed.has(list.id))
      state.unsyncedListIds = state.unsyncedListIds.filter((id) => !removed.has(id))
    },
    /** The lists in a new order (`ids` is the whole order). */
    reorderJournalLists(state, action: PayloadAction<string[]>) {
      const next = reorderById(state.lists, action.payload)
      if (next.every((list, index) => list.id === state.lists[index].id)) return
      state.lists = next
      state.orderUpdatedAt = nowIso()
    },
    /** New duas at the end of the list, in the order given. Blank ones are ignored. */
    addJournalDuas(state, action: PayloadAction<{ listId: string; duas: JournalDua[] }>) {
      const list = state.lists.find((item) => item.id === action.payload.listId)
      const duas = action.payload.duas.map(({ id, text }) => ({ id, text: cleanDua(text) })).filter((dua) => dua.text)
      if (!list || duas.length === 0) return
      const at = nowIso()
      list.duas.push(...duas.map((dua) => ({ ...dua, updatedAt: at })))
      list.updatedAt = at
    },
    /** Changes the words of one dua. A blank text is ignored. */
    editJournalDua(state, action: PayloadAction<{ listId: string; duaId: string; text: string }>) {
      const list = state.lists.find((item) => item.id === action.payload.listId)
      const dua = list?.duas.find((item) => item.id === action.payload.duaId)
      const text = cleanDua(action.payload.text)
      if (!dua || !text || dua.text === text) return
      dua.text = text
      dua.updatedAt = nowIso()
    },
    removeJournalDuas(state, action: PayloadAction<{ listId: string; duaIds: string[] }>) {
      const list = state.lists.find((item) => item.id === action.payload.listId)
      if (!list) return
      const removed = new Set(action.payload.duaIds)
      const at = nowIso()
      const ids = list.duas.filter((dua) => removed.has(dua.id)).map((dua) => dua.id)
      state.deletedDuas = addTombstones(state.deletedDuas, ids, at)
      list.duas = list.duas.filter((dua) => !removed.has(dua.id))
      list.updatedAt = at
    },
    /** The duas of one list in a new order (`duaIds` is the whole order). */
    reorderJournalDuas(state, action: PayloadAction<{ listId: string; duaIds: string[] }>) {
      const list = state.lists.find((item) => item.id === action.payload.listId)
      if (!list) return
      list.duas = reorderById(list.duas, action.payload.duaIds)
      list.updatedAt = nowIso()
    },
    /** A shared list the user accepted: their own copy (new ids). Ignored when the journal is full. */
    journalListReceived(state, action: PayloadAction<JournalList>) {
      if (state.lists.length >= MAX_JOURNAL_LISTS) return
      if (state.lists.some((list) => list.id === action.payload.id)) return
      const at = nowIso()
      const duas = action.payload.duas.map((dua) => ({ ...dua, updatedAt: at }))
      state.lists.push({ ...action.payload, duas, updatedAt: at })
    },
  },
  extraReducers: (builder) => {
    builder.addCase(libraryDownloaded, (state, action) => {
      const { library, startedAt, replace } = action.payload
      const { journalLists, journalDuas, journalOrder, deleted } = library
      return mergeJournal(
        state,
        {
          lists: journalLists,
          duas: journalDuas,
          order: journalOrder,
          deletedLists: deleted.journalLists,
          deletedDuas: deleted.journalDuas,
        },
        startedAt,
        replace,
      )
    })
    builder.addCase(syncSucceeded, (state, action) => {
      state.deletedLists = clearSyncedTombstones(state.deletedLists, action.payload.at)
      state.deletedDuas = clearSyncedTombstones(state.deletedDuas, action.payload.at)
    })
    builder.addCase(syncedDataCleared, () => initialState)
    builder.addCase(accountDeleted, (state) => {
      state.unsyncedListIds = []
    })
  },
})

export const {
  setJournalLists,
  setJournalSyncMeta,
  accountJournalMerged,
  journalListsRefused,
  addJournalList,
  renameJournalList,
  removeJournalLists,
  reorderJournalLists,
  addJournalDuas,
  editJournalDua,
  removeJournalDuas,
  reorderJournalDuas,
  journalListReceived,
} = journalSlice.actions
export default journalSlice.reducer
