import { signedIn, signedOut } from '@/redux/reducers/userSlice'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type SyncStatus = 'idle' | 'syncing' | 'failed'
/** Why an automatic sync did not start: no internet, or "Wi-Fi only" is on and the phone is on mobile data. */
export type SyncBlock = 'offline' | 'wifi'

export interface SyncState {
  /** Sync by itself while signed in: when the app opens, after changes, and when the internet comes back. */
  auto: boolean
  /** Automatic sync only on Wi-Fi. "Sync now" always works. */
  wifiOnly: boolean
  /** When the last successful sync began (what changed before it is on the server), or null if there never was one. */
  lastSyncedAt: string | null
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
  bannerDismissedAt: null,
  status: 'idle',
  blockedBy: null,
}

/** The part of the state that is saved on the device. */
export type SavedSync = Pick<SyncState, 'auto' | 'wifiOnly' | 'lastSyncedAt' | 'bannerDismissedAt'>

const resetForOtherAccount = (state: SyncState) => {
  state.lastSyncedAt = null
  state.bannerDismissedAt = null
  state.status = 'idle'
  state.blockedBy = null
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
    syncStarted(state) {
      state.status = 'syncing'
      state.blockedBy = null
    },
    /** `at` is when the sync began: everything stamped before it is now on the server (and the duas and collections slices drop the deletions up to it). */
    syncSucceeded(state, action: PayloadAction<{ at: string }>) {
      state.status = 'idle'
      state.blockedBy = null
      state.lastSyncedAt = action.payload.at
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
    builder.addCase(signedIn, resetForOtherAccount)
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
