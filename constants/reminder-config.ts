/**
 * Settings for the reminders (local notifications): when they are sent, how far ahead they are scheduled, and the
 * limits. The texts are in locales/en.ts (`reminder.*`), what is sent and when is built in lib/reminders/. Which dua the
 * daily reminder is about is in constants/daily-dua-config.ts (the same dua of the day the Home banner uses).
 */

import type { ReminderKind } from '@/lib/reminders/types'

/** The time of the daily reminder before the user picks one. */
export const DEFAULT_DAILY_REMINDER_TIME = { hour: 8, minute: 0 } as const

/** Special reminders are sent at one of two times (the user's local time). */
export const MORNING_TIME = { hour: 7, minute: 30 } as const
/** "This evening": before Maghrib in most places, so the night of Laylatul Qadr or a fast to plan for is still ahead. */
export const EVENING_TIME = { hour: 17, minute: 0 } as const

/** The daily reminder is scheduled this many days ahead, each day with its own dua, and topped up whenever the app opens. */
export const DAILY_WINDOW_DAYS = 14

/** Special reminders are scheduled this far ahead. It must reach the 100 days before Ramadan. */
export const SPECIAL_HORIZON_DAYS = 130

/** iOS keeps at most 64 pending notifications, so the schedule never holds more than this (the nearest ones win). */
export const MAX_SCHEDULED = 60

/**
 * A reminder only goes into the notification centre when the app was last open at most this many days before it was
 * sent (the daily reminders are scheduled two weeks ahead). After a longer gap, or when the phone's clock was moved, the
 * app cannot know what the phone really sent, so it lists nothing.
 */
export const MAX_DELIVERY_GAP_DAYS = 14

/** The notification centre keeps this many (the oldest are dropped). */
export const MAX_CENTRE_ITEMS = 100

/**
 * Reminders of these kinds are still sent as phone notifications but never listed in the notification centre. The daily
 * dua is one a day, so it would bury the special days, the shares and the like that the centre is for.
 */
export const KINDS_NOT_IN_CENTRE: readonly ReminderKind[] = ['daily']

/** Whether a reminder of this kind is listed in the notification centre. */
export const isShownInCentre = (kind: ReminderKind): boolean => !KINDS_NOT_IN_CENTRE.includes(kind)

/** Android notification channels (the user can change each in the phone's settings). */
export const CHANNEL_DAILY = 'daily'
export const CHANNEL_SPECIAL = 'special'

/** The Android channel names in the phone's settings (not translated: they are shown by Android, not the app). */
export const CHANNEL_NAMES = { daily: 'Daily dua', special: 'Special days' } as const
