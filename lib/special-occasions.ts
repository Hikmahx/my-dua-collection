import type { ExploreTopic } from '@/constants/explore-topics'
import { data, type SpecialBadge, type SpecialOccasion } from '@/data'
import { adjustedHijri, daysUntilHijriDate, type HijriAdjustment } from '@/lib/islamic-season'
import { REMINDER_TARGETS } from '@/lib/reminders/targets'
import type { TranslationKey } from '@/locales'

/**
 * The special occasions (data/special.json): Ramadan, Dhul Hijjah, Ashura, Eid, Mawlid... For the days one is on,
 * Explore shows its block in the middle of the grid and Home pins its collection first. Ramadan and Dhul Hijjah also
 * get a countdown pop-up. Pure functions: the screens read the result through `useSpecialOccasions` and never work
 * out dates themselves. Dates are Hijri, so they follow the Hijri date adjustment of Settings like everything else.
 */

export const SPECIAL_OCCASIONS: readonly SpecialOccasion[] = data.special

/** Where the block goes in the 3x3 Explore grid (0-based): the middle cell. */
export const SPECIAL_EXPLORE_SLOT = 4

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
  const { month, fromDay, toDay } = occasion.window
  const today = adjustedHijri(date, adjustment)
  if (today.month === month && today.day >= fromDay && today.day <= toDay) return true
  return occasion.leadDays > 0 && daysUntilStart(occasion, date, adjustment) <= occasion.leadDays
}

/** The occasions that are on today, in the order of the data file (the first one is the one Explore shows). */
export const getActiveOccasions = (date: Date = new Date(), adjustment: HijriAdjustment = 0): SpecialOccasion[] =>
  SPECIAL_OCCASIONS.filter((occasion) => isOccasionOn(occasion, date, adjustment))

/** The occasion whose countdown is the reminder target `reminderOccasion` (e.g. 'ramadanStart'), if any. */
export const findCountdownOccasion = (reminderOccasion: unknown): SpecialOccasion | undefined =>
  SPECIAL_OCCASIONS.find((occasion) => occasion.countdown?.occasion === reminderOccasion)

/** Days until a countdown occasion starts, or null once it has started (or when it has no countdown). */
export function getCountdownDays(occasion: SpecialOccasion, date: Date, adjustment: HijriAdjustment): number | null {
  if (!occasion.countdown) return null
  const days = daysUntilStart(occasion, date, adjustment)
  return days > 0 ? days : null
}

/**
 * The countdown to show today: an occasion with a countdown whose days-until is one of its reminder's countdown days
 * (lib/reminders/targets.ts), so the pop-up comes on the same days as the notification, with or without notifications.
 */
export function getDueCountdown(
  date: Date = new Date(),
  adjustment: HijriAdjustment = 0,
): { occasion: SpecialOccasion; days: number } | null {
  for (const occasion of SPECIAL_OCCASIONS) {
    const days = getCountdownDays(occasion, date, adjustment)
    const target = REMINDER_TARGETS.find((item) => item.occasion === occasion.countdown?.occasion)
    if (days !== null && target?.countdown.includes(days)) return { occasion, days }
  }
  return null
}

/** One value for one countdown on one day, so the pop-up shows once however often the app opens that day. */
export function countdownKey(occasion: SpecialOccasion, days: number, date: Date = new Date()): string {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
  return `${occasion.id}:${start.getFullYear()}-${start.getMonth() + 1}-${start.getDate()}:${days}`
}

/** Where to go to show the countdown pop-up (app open, or a countdown notification that was tapped). */
export const countdownRoute = (occasionId: string, days: number) =>
  ({ pathname: '/occasion-countdown', params: { occasion: occasionId, days: String(days) } }) as const

/**
 * The Explore topics with the occasion's block in the middle cell, still 9 in all. The block takes the place of the
 * topic it names in `replacesTopicId` (Ramadan replaces "Ramadan & other fasting"); with none to replace, the last topic
 * makes room. Without an occasion the topics are returned as they are.
 */
export function arrangeExploreTopics(topics: readonly ExploreTopic[], occasion?: SpecialOccasion): ExploreTopic[] {
  if (!occasion) return [...topics]
  const rest = topics.filter((topic) => topic.id !== occasion.replacesTopicId)
  const kept = rest.length < topics.length ? rest : rest.slice(0, -1)
  const block: ExploreTopic = { ...occasion.explore, badge: occasion.badge }
  return [...kept.slice(0, SPECIAL_EXPLORE_SLOT), block, ...kept.slice(SPECIAL_EXPLORE_SLOT)]
}
