import type { ExploreTopic } from '@/constants/explore-topics'
import { data, type SpecialBadge, type SpecialCollection, type SpecialOccasion } from '@/data'
import { adjustedHijri, daysUntilHijriDate, occasionOf, type HijriAdjustment } from '@/lib/islamic-season'
import { REMINDER_TARGETS } from '@/lib/reminders/targets'
import type { TranslationKey } from '@/locales'

/**
 * The special occasions (data/special.json): Ramadan, Dhul Hijjah, Ashura, Eid, Mawlid... For the days one is on,
 * Explore shows its block in the middle of the grid and Home pins its collection first. Ramadan and Dhul Hijjah also
 * get a countdown pop-up. Pure functions: the screens read the result through `useSpecialOccasions` and never work
 * out dates themselves. Dates are Hijri, so they follow the Hijri date adjustment of Settings like everything else.
 */

export const SPECIAL_OCCASIONS: readonly SpecialOccasion[] = data.special

/**
 * Where the blocks go in the 3x3 Explore grid (0-based): the middle cell, and the one under it when a second occasion is
 * on. Two is the most the grid shows.
 */
export const SPECIAL_EXPLORE_SLOTS = [4, 7] as const

/** Home pins one special collection at most (see `getPinnedCollections`). */
const MAX_PINNED_COLLECTIONS = 1

/** With two blocks on the grid, this regular topic makes room for the second one (and the topics after it move up). */
const DROPPED_FOR_SECOND_BLOCK = 'hijamah'

/** The text under the block's label, by badge. */
export const SPECIAL_BADGE_KEYS = {
  season: 'special.badge.season',
  occasion: 'special.badge.occasion',
} as const satisfies Record<SpecialBadge, TranslationKey>

/** Days from `date` until the occasion starts (0 on its first day; during the occasion, the days until next year's). */
const daysUntilStart = (occasion: SpecialOccasion, date: Date, adjustment: HijriAdjustment) =>
  daysUntilHijriDate(occasion.window.month, occasion.window.fromDay, date, adjustment)

/** True from `leadDays` before the first day until the last day of its window. */
export function isOccasionOn(occasion: SpecialOccasion, date: Date, adjustment: HijriAdjustment): boolean {
  if (isInWindow(occasion, date, adjustment)) return true
  return occasion.leadDays > 0 && daysUntilStart(occasion, date, adjustment) <= occasion.leadDays
}

/** True on the days of the window itself, not in the days before it. */
const isInWindow = (occasion: SpecialOccasion, date: Date, adjustment: HijriAdjustment) => {
  const { month, fromDay, toDay } = occasion.window
  const today = adjustedHijri(date, adjustment)
  return today.month === month && today.day >= fromDay && today.day <= toDay
}

/**
 * The occasions that are on today, the first one first. The ones whose days it is come first, then the ones that start
 * soonest; at a tie the order of the data file decides. Explore shows the first two blocks and Home pins one
 * collection, so the day itself is never left out for an occasion that starts tomorrow.
 */
export function getActiveOccasions(date: Date = new Date(), adjustment: HijriAdjustment = 0): SpecialOccasion[] {
  const rank = (occasion: SpecialOccasion) => (isInWindow(occasion, date, adjustment) ? -1 : daysUntilStart(occasion, date, adjustment))
  return SPECIAL_OCCASIONS.filter((occasion) => isOccasionOn(occasion, date, adjustment)).sort((a, b) => rank(a) - rank(b))
}

/** The icon of an occasion: its collection's, or its Explore block's when it has no collection. */
export const getOccasionIconKey = (occasion: SpecialOccasion) => occasion.collection?.iconKey ?? occasion.explore.iconKey

/** When it started relative to today: 0 or less when it is on (days since its first day), more than 0 while it is coming. */
const startOffset = (occasion: SpecialOccasion, date: Date, adjustment: HijriAdjustment) =>
  isInWindow(occasion, date, adjustment)
    ? occasion.window.fromDay - adjustedHijri(date, adjustment).day
    : daysUntilStart(occasion, date, adjustment)

/**
 * The collection to pin first on Home: one at most. Of the (at most two) occasions that are shown, the one that starts
 * latest gives it (Arafah over Dhul Hijjah, Eid el-Kabir over Dhul Hijjah, Laylatul Qadr over Ramadan). If that one has
 * no collection (Ashura), the other one's is used.
 */
export function getPinnedCollections(
  active: readonly SpecialOccasion[],
  date: Date = new Date(),
  adjustment: HijriAdjustment = 0,
): SpecialCollection[] {
  const shown = active.slice(0, SPECIAL_EXPLORE_SLOTS.length)
  const latestFirst = [...shown].sort((a, b) => startOffset(b, date, adjustment) - startOffset(a, date, adjustment))
  return latestFirst.flatMap((occasion) => occasion.collection ?? []).slice(0, MAX_PINNED_COLLECTIONS)
}

/** The occasion whose countdown is the reminder target `reminderOccasion` (e.g. 'ramadanStart'), if any. */
export const findCountdownOccasion = (reminderOccasion: unknown): SpecialOccasion | undefined =>
  SPECIAL_OCCASIONS.find((occasion) => occasion.countdown?.occasion === reminderOccasion)

/** Days until a countdown occasion starts, or null once it has started (or when it has no countdown). */
export function getCountdownDays(occasion: SpecialOccasion, date: Date, adjustment: HijriAdjustment): number | null {
  if (!occasion.countdown) return null
  const days = daysUntilStart(occasion, date, adjustment)
  return days > 0 ? days : null
}

/** What to show on the pop-up: a countdown (`days` left) or, on the day itself, a celebration (`days` is null). */
export interface DuePopup {
  occasion: SpecialOccasion
  days: number | null
}

/**
 * The pop-up to show today, if any. A countdown: an occasion with a countdown whose days-until is one of its reminder's
 * countdown days (lib/reminders/targets.ts), so the pop-up comes on the same days as the notification, with or without
 * notifications. A celebration: today is the day an occasion's `celebration` names.
 */
export function getDuePopup(date: Date = new Date(), adjustment: HijriAdjustment = 0): DuePopup | null {
  const today = occasionOf(adjustedHijri(date, adjustment))
  for (const occasion of SPECIAL_OCCASIONS) {
    if (today && occasion.celebration?.occasion === today) return { occasion, days: null }
    const days = getCountdownDays(occasion, date, adjustment)
    const target = REMINDER_TARGETS.find((item) => item.occasion === occasion.countdown?.occasion)
    if (days !== null && target?.countdown.includes(days)) return { occasion, days }
  }
  return null
}

/**
 * The pop-up a tapped notification opens, if any: the countdown of a countdown reminder (with the days left today, which
 * differs from the text of the notification when the tap comes late), the celebration of a day-of reminder.
 */
export function getPopupForReminder(
  kind: string | undefined,
  reminderOccasion: unknown,
  date: Date,
  adjustment: HijriAdjustment,
): DuePopup | null {
  if (kind === 'occasion') {
    const occasion = SPECIAL_OCCASIONS.find((item) => item.celebration?.occasion === reminderOccasion)
    return occasion ? { occasion, days: null } : null
  }
  const occasion = kind === 'countdown' ? findCountdownOccasion(reminderOccasion) : undefined
  const days = occasion && getCountdownDays(occasion, date, adjustment)
  return occasion && days ? { occasion, days } : null
}

/** One value for one pop-up on one day, so it shows once however often the app opens that day. */
export function popupKey(occasion: SpecialOccasion, days: number | null, date: Date = new Date()): string {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() + (days ?? 0))
  return `${occasion.id}:${start.getFullYear()}-${start.getMonth() + 1}-${start.getDate()}:${days ?? 'day'}`
}

/** Where to go to show the pop-up (app open, or a notification that was tapped). No `days`: the celebration. */
export const popupRoute = (occasionId: string, days?: number | null) =>
  ({ pathname: '/occasion-popup', params: days ? { occasion: occasionId, days: String(days) } : { occasion: occasionId } }) as const

/**
 * The Explore topics with the active occasions' blocks in the middle cells (the second one under the first), still 9 in
 * all. Each block takes the place of the topic it names in `replacesTopicId` (Ramadan replaces "Ramadan & other
 * fasting"). Whatever is still too many goes: the last topic for one block, "Hijamah" for two. Without an occasion the
 * topics are returned as they are.
 */
export function arrangeExploreTopics(topics: readonly ExploreTopic[], occasions: readonly SpecialOccasion[] = []): ExploreTopic[] {
  const shown = occasions.slice(0, SPECIAL_EXPLORE_SLOTS.length)
  if (shown.length === 0) return [...topics]
  let rest = topics.filter((topic) => !shown.some((occasion) => occasion.replacesTopicId === topic.id))
  while (rest.length > topics.length - shown.length) {
    const dropped = shown.length > 1 ? DROPPED_FOR_SECOND_BLOCK : undefined
    rest = rest.some((topic) => topic.id === dropped) ? rest.filter((topic) => topic.id !== dropped) : rest.slice(0, -1)
  }
  shown.forEach((occasion, index) => {
    rest.splice(SPECIAL_EXPLORE_SLOTS[index], 0, { ...occasion.explore, badge: occasion.badge })
  })
  return rest
}
