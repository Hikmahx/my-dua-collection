import { isShownInCentre, MAX_CENTRE_ITEMS, MAX_DELIVERY_GAP_DAYS } from '@/constants/reminder-config'
import type { ReminderKind, StoredReminder } from '@/lib/reminders/types'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

/** One entry of the notification centre: a reminder that has been sent. */
export interface NotificationItem {
  /** The reminder's id, so the same reminder is never listed twice. */
  id: string
  kind: ReminderKind
  title: string
  body: string
  /** When it was sent (ISO date). */
  createdAt: string
  read: boolean
  /** Tapping the item opens this dua. */
  duaId?: string
}

export interface NotificationsState {
  /** The notification centre, newest first. */
  items: NotificationItem[]
  /** What is scheduled on the phone right now (see lib/reminders/). When one of them is due it moves into `items`. */
  schedule: StoredReminder[]
  /** The last time the app moved due reminders into the centre (ISO date), to know what was sent since. */
  lastCheckedAt: string | null
  /** The ids of the share notifications the user has opened (see lib/share-notifications.ts; the shares are not copied here). */
  readShareEvents: string[]
  /** Clear all hides the share notifications up to this time (ISO date). */
  shareEventsClearedAt: string | null
}

const initialState: NotificationsState = { items: [], schedule: [], lastCheckedAt: null, readShareEvents: [], shareEventsClearedAt: null }

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    /** Remembers what was just scheduled. */
    remindersScheduled(state, action: PayloadAction<StoredReminder[]>) {
      state.schedule = action.payload
    },
    /**
     * Moves the reminders that were sent since the app last looked (their time came after that, and before now) into the
     * notification centre as unread. Called when the app opens or comes to the front, and when a notification arrives
     * while the app is open. When the app was last open more than MAX_DELIVERY_GAP_DAYS ago, or the clock went back, it
     * lists nothing: it cannot tell what the phone really sent (this is also what a moved phone clock looks like).
     */
    remindersDelivered(state, action: PayloadAction<string>) {
      const now = action.payload
      const last = state.lastCheckedAt
      state.lastCheckedAt = now
      const gap = last ? Date.parse(now) - Date.parse(last) : NaN
      const trusted = gap >= 0 && gap <= MAX_DELIVERY_GAP_DAYS * 24 * 60 * 60 * 1000

      const due = state.schedule.filter((reminder) => reminder.fireAt <= now)
      state.schedule = state.schedule.filter((reminder) => reminder.fireAt > now)
      if (!trusted) return

      for (const reminder of due) {
        if (!isShownInCentre(reminder.kind)) continue // sent as a notification, but not listed (see KINDS_NOT_IN_CENTRE)
        if (reminder.fireAt <= (last as string)) continue
        if (state.items.some((item) => item.id === reminder.id)) continue
        state.items.push({
          id: reminder.id,
          kind: reminder.kind,
          title: reminder.title,
          body: reminder.body,
          createdAt: reminder.fireAt,
          read: false,
          ...(reminder.duaId ? { duaId: reminder.duaId } : {}),
        })
      }
      state.items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      state.items = state.items.slice(0, MAX_CENTRE_ITEMS)
    },
    notificationRead(state, action: PayloadAction<string>) {
      const item = state.items.find((entry) => entry.id === action.payload)
      if (item) item.read = true
    },
    allNotificationsRead(state) {
      for (const item of state.items) item.read = true
    },
    /** Share notifications are marked read by their id (`ShareEvent.id`). */
    shareEventsRead(state, action: PayloadAction<string[]>) {
      state.readShareEvents = [...new Set([...state.readShareEvents, ...action.payload])]
    },
    /** Clear all: empties the reminders and hides the share notifications so far (`now`, an ISO date). */
    notificationsCleared(state, action: PayloadAction<string>) {
      state.items = []
      state.readShareEvents = []
      state.shareEventsClearedAt = action.payload
    },
    /** Puts the saved notifications back on launch. */
    hydrateNotifications(state, action: PayloadAction<Partial<NotificationsState>>) {
      Object.assign(state, action.payload)
    },
  },
})

export const {
  remindersScheduled,
  remindersDelivered,
  notificationRead,
  allNotificationsRead,
  shareEventsRead,
  notificationsCleared,
  hydrateNotifications,
} = notificationsSlice.actions
export default notificationsSlice.reducer
