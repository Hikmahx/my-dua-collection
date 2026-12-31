import type { LibraryDownload } from '@/lib/sync-api'
import { signedIn, signedOut } from '@/redux/reducers/userSlice'
import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit'

export type SyncStatus = 'idle' | 'syncing' | 'failed'
/** Why an automatic sync did not start: no internet, or "Wi-Fi only" is on and the phone is on mobile data. */
export type SyncBlock = 'offline' | 'wifi'

/**
 * The server's changes, handled by the duas and collections slices. `replace` is true for the first download, when
 * the reply is the whole library and takes the place of what is here.
 */
export const libraryDownloaded = createAction<{ library: LibraryDownload; startedAt: string; replace: boolean }>(
  'sync/libraryDownloaded',
)

/** Duas a download removed: they leave the favorites (duas slice) and the collections (collections slice). */
export const downloadedDuasRemoved = createAction<string[]>('sync/downloadedDuasRemoved')

/** The user signed out: what sync keeps in the account leaves this device (duas and collections slices). */
export const syncedDataCleared = createAction('sync/syncedDataCleared')

/** The account was deleted. The duas stay on this device as a guest's. */
export const accountDeleted = createAction('sync/accountDeleted')

export interface SyncState {
  /** Sync by itself while signed in: when the app opens, after changes, and when the internet comes back. */
  auto: boolean
  /** Automatic sync only on Wi-Fi. "Sync now" always works. */
  wifiOnly: boolean
  /** When the last successful sync began (what changed before it is on the server), or null if there never was one. */
  lastSyncedAt: string | null
  /** Where the last download got to (`since` of the next one), or null before the first. */
  cursor: string | null
  /** The account the duas on this device belong to, or null when they are a guest's. Outlives an expired session. */
  ownerId: string | null
  /** Whether the whole journal has been sent once. People who synced before the journal did have a cursor already. */
  journalSynced: boolean
  /** When the user last closed the Home banner. */
  bannerDismissedAt: string | null
  // The two below only describe what is happening now, so they are not saved.
  status: SyncStatus
  blockedBy: SyncBlock | null
}

export const initialSyncState: SyncState = {
  auto: true,
  wifiOnly: false,
  lastSyncedAt: null,
  cursor: null,
  ownerId: null,
  journalSynced: false,
  bannerDismissedAt: null,
  status: 'idle',
  blockedBy: null,
}

/** The part of the state that is saved on the device. */
export type SavedSync = Pick<SyncState, 'auto' | 'wifiOnly' | 'lastSyncedAt' | 'cursor' | 'ownerId' | 'journalSynced' | 'bannerDismissedAt'>

const resetForOtherAccount = (state: SyncState) => {
  state.lastSyncedAt = null
  state.cursor = null
  state.journalSynced = false
  state.bannerDismissedAt = null
  state.status = 'idle'
  state.blockedBy = null
}

const releaseData = (state: SyncState) => {
  state.ownerId = null
}

const syncSlice = createSlice({
  name: 'sync',
  initialState: initialSyncState,
  reducers: {
    setAutoSync(state, action: PayloadAction<boolean>) {
      state.auto = action.payload
      state.blockedBy = null
    },
    setWifiOnly(state, action: PayloadAction<boolean>) {
      state.wifiOnly = action.payload
      state.blockedBy = null
    },
    syncStarted(state, action: PayloadAction<string>) {
      state.ownerId = action.payload
      state.status = 'syncing'
      state.blockedBy = null
    },
    /** `at` is when the sync began: everything stamped before it is now on the server (and the duas and collections slices drop the deletions up to it). */
    syncSucceeded(state, action: PayloadAction<{ at: string; cursor: string }>) {
      state.status = 'idle'
      state.blockedBy = null
      state.lastSyncedAt = action.payload.at
      state.cursor = action.payload.cursor
      state.journalSynced = true
    },
    syncFailed(state) {
      state.status = 'failed'
    },
    /** An automatic sync waited for the internet or for Wi-Fi. */
    syncBlocked(state, action: PayloadAction<SyncBlock>) {
      state.blockedBy = action.payload
    },
    bannerDismissed(state, action: PayloadAction<{ at: string }>) {
      state.bannerDismissedAt = action.payload.at
    },
    /** Puts the saved state back on launch. */
    hydrateSync(state, action: PayloadAction<Partial<SavedSync>>) {
      Object.assign(state, action.payload)
    },
  },
  extraReducers: (builder) => {
    // The sync state belongs to one account: a new sign-in or a sign-out starts again, so the next account's changes are all "waiting"
    builder.addCase(signedIn, (state, action) => {
      resetForOtherAccount(state)
      state.ownerId = action.payload.id
    })
    // signed out on purpose, or the account was deleted: what is left here belongs to no account
    builder.addCase(syncedDataCleared, releaseData)
    builder.addCase(accountDeleted, releaseData)
    builder.addCase(signedOut, resetForOtherAccount)
  },
})

export const {
  setAutoSync,
  setWifiOnly,
  syncStarted,
  syncSucceeded,
  syncFailed,
  syncBlocked,
  bannerDismissed,
  hydrateSync,
} = syncSlice.actions
export default syncSlice.reducer
