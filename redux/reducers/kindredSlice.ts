import { data, type Share, type UserKindred } from '@/data'
import type { KindredEntry, PersonCard } from '@/lib/kindred'
import { signedOut } from '@/redux/reducers/userSlice'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface KindredState {
  /** The user_kindred table: everyone's rows (the screens read the signed-in user's). */
  kindred: UserKindred[]
  /** The names and avatars of kindred fetched from the API. */
  people: PersonCard[]
  /** The shares table. */
  shares: Share[]
}

// Starts as the dummy data in data/. Kindred come from the API once signed in; shares are still local.
const toRow = (userId: string, { user, groups, createdAt }: KindredEntry): UserKindred => ({ userId, kindredId: user.id, groups, createdAt })

function keepPeople(state: KindredState, people: PersonCard[]) {
  const byId = new Map([...state.people, ...people].map((person) => [person.id, person]))
  state.people = [...byId.values()]
}
export const initialKindredState: KindredState = {
  kindred: data.kindred,
  people: [],
  shares: data.shares,
}

const kindredSlice = createSlice({
  name: 'kindred',
  initialState: initialKindredState,
  reducers: {
    /** The API's list replaces this user's rows. */
    kindredLoaded(state, action: PayloadAction<{ userId: string; entries: KindredEntry[] }>) {
      const { userId, entries } = action.payload
      state.kindred = [...state.kindred.filter((row) => row.userId !== userId), ...entries.map((entry) => toRow(userId, entry))]
      keepPeople(state, entries.map((entry) => entry.user))
    },
    /** The API saved one person (new, or with new groups). */
    kindredSaved(state, action: PayloadAction<{ userId: string; entry: KindredEntry }>) {
      const { userId, entry } = action.payload
      const row = toRow(userId, entry)
      const index = state.kindred.findIndex((item) => item.userId === userId && item.kindredId === row.kindredId)
      if (index >= 0) state.kindred[index] = row
      else state.kindred.push(row)
      keepPeople(state, [entry.user])
    },
    /** Adds someone as kindred. A person who is already kindred keeps one row; only the groups change. */
    kindredAdded(state, action: PayloadAction<UserKindred>) {
      const { userId, kindredId, groups } = action.payload
      const existing = state.kindred.find((row) => row.userId === userId && row.kindredId === kindredId)
      if (existing) existing.groups = groups
      else state.kindred.push(action.payload)
    },
    /** Takes someone out of the kindred. Shares already sent or received are not touched: they use ids. */
    kindredRemoved(state, action: PayloadAction<{ userId: string; kindredId: string }>) {
      const { userId, kindredId } = action.payload
      state.kindred = state.kindred.filter((row) => !(row.userId === userId && row.kindredId === kindredId))
    },
    sharesSent(state, action: PayloadAction<Share[]>) {
      state.shares.push(...action.payload)
    },
    /** The recipient accepted or declined (see lib/share-rules.ts `respondToShare`). */
    shareUpdated(state, action: PayloadAction<Share>) {
      const index = state.shares.findIndex((share) => share.id === action.payload.id)
      if (index >= 0) state.shares[index] = action.payload
    },
    /** Puts the saved state back on launch. */
    hydrateKindred(state, action: PayloadAction<Partial<KindredState>>) {
      Object.assign(state, action.payload)
    },
  },
  extraReducers: (builder) => {
    // the next person on this phone must not see them
    builder.addCase(signedOut, (state) => {
      state.kindred = initialKindredState.kindred
      state.people = []
    })
  },
})

export const {
  kindredLoaded,
  kindredSaved,
  kindredAdded,
  kindredRemoved,
  sharesSent,
  shareUpdated,
  hydrateKindred,
} = kindredSlice.actions
export default kindredSlice.reducer
