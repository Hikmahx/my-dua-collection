import { isAfter, timeOf, type Tombstone } from '@/lib/sync-meta'

/** The "your duas are not backed up" banner shows when changes have waited this long without a sync. */
export const SYNC_STALE_AFTER_DAYS = 7
/** A guest is asked to sign in once they have made at least this many duas and collections of their own. */
export const GUEST_PROMPT_MIN_ITEMS = 3
/** After the banner is closed it stays away this many days (the sign-in one comes back less often). */
export const BANNER_SNOOZE_DAYS = { stale: 3, guest: 30 } as const

const DAY_MS = 24 * 60 * 60 * 1000

export interface UnsyncedInput {
  /** The duas the user added or received (not the built-in ones). */
  duas: { updatedAt?: string }[]
  collections: { updatedAt?: string }[]
  favoritesUpdatedAt?: string
  deletedDuas: Tombstone[]
  deletedCollections: Tombstone[]
  /** Any further change dates (the Dua journal's). */
  otherStamps?: (string | undefined)[]
  /** What `otherStamps` are compared with: null while the journal has never been sent. */
  otherSince?: string | null
  /** When the last sync began, or null if there never was one (then everything is waiting). */
  lastSyncedAt: string | null
}

export interface UnsyncedInfo {
  /** How many things changed since the last sync: duas, collections, the favorites list, deletions. */
  count: number
  /** When the oldest waiting change was made, or null if none is waiting. */
  oldestAt: string | null
  /** When the newest waiting change was made, or null if none is waiting. */
  newestAt: string | null
}

/** What changed on this device since the last sync (anything stamped later than it, and every deletion not yet sent). */
export function getUnsyncedInfo(input: UnsyncedInput): UnsyncedInfo {
  const stamps: (string | undefined)[] = [
    ...input.duas.map((dua) => dua.updatedAt),
    ...input.collections.map((collection) => collection.updatedAt),
    input.favoritesUpdatedAt,
    ...input.deletedDuas.map((tombstone) => tombstone.deletedAt),
    ...input.deletedCollections.map((tombstone) => tombstone.deletedAt),
  ]
  const waiting = stamps.filter((at): at is string => isAfter(at, input.lastSyncedAt))
  const otherSince = input.otherSince === undefined ? input.lastSyncedAt : input.otherSince
  waiting.push(...(input.otherStamps ?? []).filter((at): at is string => isAfter(at, otherSince)))
  if (waiting.length === 0) return { count: 0, oldestAt: null, newestAt: null }
  const sorted = [...waiting].sort((a, b) => timeOf(a) - timeOf(b))
  return { count: waiting.length, oldestAt: sorted[0], newestAt: sorted[sorted.length - 1] }
}

export type SyncBanner =
  /** Signed in, and changes have been waiting for a long time. `since` is when the last sync (or the oldest change) was. */
  | { kind: 'stale'; count: number; since: string; neverSynced: boolean }
  /** Not signed in, with a library worth backing up. */
  | { kind: 'guest'; count: number }

export interface SyncBannerInput {
  signedIn: boolean
  unsynced: UnsyncedInfo
  lastSyncedAt: string | null
  /** How many duas and collections the user made or received. */
  ownItemCount: number
  /** When the user last closed the banner, or null. */
  dismissedAt: string | null
  now: number
}

/** The banner to show on Home, or null. */
export function getSyncBanner(input: SyncBannerInput): SyncBanner | null {
  const { signedIn, unsynced, lastSyncedAt, ownItemCount, dismissedAt, now } = input
  const snoozed = (days: number) => !!dismissedAt && now - timeOf(dismissedAt) < days * DAY_MS

  if (!signedIn) {
    if (ownItemCount < GUEST_PROMPT_MIN_ITEMS || snoozed(BANNER_SNOOZE_DAYS.guest)) return null
    return { kind: 'guest', count: ownItemCount }
  }

  if (unsynced.count === 0) return null
  const since = lastSyncedAt ?? unsynced.oldestAt
  if (!since || now - timeOf(since) < SYNC_STALE_AFTER_DAYS * DAY_MS) return null
  if (snoozed(BANNER_SNOOZE_DAYS.stale)) return null
  return { kind: 'stale', count: unsynced.count, since, neverSynced: !lastSyncedAt }
}

export type RelativeTime =
  | { unit: 'now' }
  | { unit: 'minutes' | 'hours' | 'days'; count: number }
  | { unit: 'date' }

/** How long ago `iso` was, in the coarsest unit that reads naturally. A week or more is a date. */
export function getRelativeTime(iso: string, now: number): RelativeTime {
  const minutes = Math.floor((now - timeOf(iso)) / 60000)
  if (minutes < 1) return { unit: 'now' }
  if (minutes < 60) return { unit: 'minutes', count: minutes }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return { unit: 'hours', count: hours }
  const days = Math.floor(hours / 24)
  if (days < 7) return { unit: 'days', count: days }
  return { unit: 'date' }
}
